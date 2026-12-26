
import json
import os
import re
from pathlib import Path
from typing import Optional

from dotenv import load_dotenv
from google import genai

from app.database.mongodb import reconciliation_collection


# --------------------------------------------------
# CONFIGURATION
# --------------------------------------------------

BACKEND_DIR = Path(__file__).resolve().parents[2]
load_dotenv(dotenv_path=BACKEND_DIR / ".env")

MAX_RETRIEVED_RECORDS = 20
SEMANTIC_RESULT_LIMIT = 5

GEMINI_API_KEY = os.getenv("GEMINI_API_KEY")
EMBEDDING_MODEL = os.getenv(
    "GEMINI_EMBEDDING_MODEL",
    "gemini-embedding-001"
)

VECTOR_INDEX_NAME = "vector_index"
VECTOR_FIELD = "embedding"
VECTOR_DIMENSIONS = 3072

_embedding_client = (
    genai.Client(api_key=GEMINI_API_KEY)
    if GEMINI_API_KEY
    else None
)

AMOUNT_FIELDS = [
    "bank_amounts",
    "razorpay_amounts",
    "ledger_amounts"
]

SOURCE_NAMES = {
    "bank": "bank_amounts",
    "razorpay": "razorpay_amounts",
    "ledger": "ledger_amounts"
}


# --------------------------------------------------
# PARSE AMOUNTS
# --------------------------------------------------

def parse_amounts(value):

    if value is None or value == "":
        return []

    if isinstance(value, list):
        return [
            float(x)
            for x in value
            if isinstance(x, (int, float))
            and not isinstance(x, bool)
        ]

    if isinstance(value, (int, float)):
        return [float(value)]

    try:
        parsed = json.loads(value)

        if isinstance(parsed, list):
            return [
                float(x)
                for x in parsed
                if isinstance(x, (int, float))
                and not isinstance(x, bool)
            ]

        if isinstance(parsed, (int, float)):
            return [float(parsed)]

    except (ValueError, TypeError):
        pass

    return []


# --------------------------------------------------
# NORMALIZE MONGODB DOCUMENT
# --------------------------------------------------

def normalize_record(document: dict) -> dict:

    result = dict(document)

    result["reference_id"] = str(
        result.get("reference_id", "")
    )

    for field in AMOUNT_FIELDS:
        result[field] = parse_amounts(
            result.get(field)
        )

    return result


# --------------------------------------------------
# FINANCIAL SUMMARY - USER SCOPED
# --------------------------------------------------

def get_financial_summary(user_id: str) -> dict:

    pipeline = [
        {
            "$match": {
                "user_id": user_id
            }
        },
        {
            "$group": {
                "_id": "$status",
                "count": {"$sum": 1}
            }
        }
    ]

    status_counts = {
        item["_id"]: item["count"]
        for item in reconciliation_collection.aggregate(
            pipeline
        )
    }

    total = sum(status_counts.values())
    matched = status_counts.get("matched", 0)

    return {
        "total_transactions": total,
        "matched": matched,
        "amount_mismatches": status_counts.get(
            "amount_mismatch", 0
        ),
        "duplicates": status_counts.get("duplicate", 0),
        "missing_records": status_counts.get(
            "missing_record", 0
        ),
        "exceptions": total - matched,
        "matching_success_rate": round(
            matched / total * 100, 2
        ) if total else 0
    }


# --------------------------------------------------
# EXTRACT TRANSACTION REFERENCES
# --------------------------------------------------

def extract_reference_ids(question: str) -> list:

    return list(dict.fromkeys(
        ref.upper()
        for ref in re.findall(
            r"\b[A-Z]{2,10}-\d+\b",
            question,
            re.IGNORECASE
        )
    ))


# --------------------------------------------------
# DETECT RECONCILIATION STATUS
# --------------------------------------------------

def detect_status(question: str) -> Optional[str]:

    q = question.lower()

    if any(word in q for word in [
        "mismatch",
        "mismatches",
        "amount difference",
        "amount discrepancy"
    ]):
        return "amount_mismatch"

    if any(word in q for word in [
        "duplicate",
        "duplicates"
    ]):
        return "duplicate"

    if any(word in q for word in [
        "missing",
        "not found",
        "absent record"
    ]):
        return "missing_record"

    if any(word in q for word in [
        "matched",
        "successfully matched",
        "successful transactions"
    ]):
        return "matched"

    return None


# --------------------------------------------------
# DETECT AMOUNT COMPARISON REQUEST
# --------------------------------------------------

def detect_amount_comparison(question: str):

    q = question.lower()
    source_pattern = r"(bank|razorpay|ledger)"

    comparator_pattern = (
        r"(higher\s+than|greater\s+than|more\s+than|"
        r"exceeds?|above|>\s*|"
        r"lower\s+than|less\s+than|below|<\s*)"
    )

    pattern = (
        rf"\b(?P<left>{source_pattern})\b"
        rf"(?:\s+\w+){{0,4}}?\s+"
        rf"(?:is\s+|are\s+)?"
        rf"(?P<operator>{comparator_pattern})"
        rf"\s*(?P<right>{source_pattern})\b"
    )

    match = re.search(pattern, q)

    if not match:
        return None

    left = match.group("left")
    right = match.group("right")
    operator = match.group("operator").strip()

    if operator in [
        ">", "higher than", "greater than",
        "more than", "exceed", "exceeds", "above"
    ]:
        direction = "greater"

    elif operator in [
        "<", "lower than", "less than", "below"
    ]:
        direction = "less"

    else:
        return None

    return {
        "left": left,
        "right": right,
        "direction": direction
    }


# --------------------------------------------------
# DETERMINISTIC FINANCIAL COMPARISON
# --------------------------------------------------

def retrieve_comparison_records(
    question: str,
    limit: int,
    user_id: str
) -> Optional[list]:

    comparison = detect_amount_comparison(question)

    if not comparison:
        return None

    left_field = SOURCE_NAMES[comparison["left"]]
    right_field = SOURCE_NAMES[comparison["right"]]

    documents = reconciliation_collection.find(
        {"user_id": user_id},
        {"_id": 0}
    )

    matching_records = []

    for document in documents:

        record = normalize_record(document)

        left_amounts = record.get(left_field, [])
        right_amounts = record.get(right_field, [])

        if not left_amounts or not right_amounts:
            continue

        left_total = round(sum(left_amounts), 2)
        right_total = round(sum(right_amounts), 2)

        if comparison["direction"] == "greater":
            matches = left_total > right_total
        else:
            matches = left_total < right_total

        if matches:
            record["amount_comparison"] = {
                "left_source": comparison["left"],
                "left_total": left_total,
                "right_source": comparison["right"],
                "right_total": right_total,
                "difference": round(
                    left_total - right_total, 2
                ),
                "condition": comparison["direction"]
            }

            matching_records.append(record)

            if len(matching_records) >= limit:
                break

    return matching_records


# --------------------------------------------------
# KEYWORD RETRIEVAL - USER SCOPED
# --------------------------------------------------

def retrieve_keyword_records(
    question: str,
    limit: int,
    user_id: str
) -> list:

    q = question.lower()

    keywords = re.findall(
        r"[a-zA-Z]{4,}",
        q
    )

    stopwords = {
        "what", "which", "where", "when",
        "show", "tell", "give", "find",
        "about", "this", "that", "these",
        "those", "with", "from", "have",
        "does", "there", "their", "transaction",
        "transactions", "please", "explain",
        "bank", "amount", "amounts"
    }

    keywords = [
        word for word in keywords
        if word not in stopwords
    ][:5]

    if not keywords:
        return []

    query = {
        "user_id": user_id,
        "$or": [
            {
                "explanation": {
                    "$regex": re.escape(word),
                    "$options": "i"
                }
            }
            for word in keywords
        ]
    }

    cursor = reconciliation_collection.find(
        query,
        {"_id": 0}
    ).limit(limit)

    return [
        normalize_record(document)
        for document in cursor
    ]


# --------------------------------------------------
# GENERATE QUERY EMBEDDING
# --------------------------------------------------

def generate_query_embedding(question: str) -> list:

    if _embedding_client is None:
        raise RuntimeError(
            "GEMINI_API_KEY is not configured."
        )

    result = _embedding_client.models.embed_content(
        model=EMBEDDING_MODEL,
        contents=question
    )

    if not result.embeddings:
        raise ValueError(
            "Gemini returned no query embedding."
        )

    vector = result.embeddings[0].values

    if len(vector) != VECTOR_DIMENSIONS:
        raise ValueError(
            f"Expected {VECTOR_DIMENSIONS} dimensions, "
            f"received {len(vector)}."
        )

    return vector


# --------------------------------------------------
# MONGODB ATLAS VECTOR SEARCH - USER FILTER
# --------------------------------------------------

def retrieve_semantic_records(
    question: str,
    user_id: str,
    limit: int = SEMANTIC_RESULT_LIMIT
) -> list:

    query_vector = generate_query_embedding(question)

    limit = max(1, min(limit, MAX_RETRIEVED_RECORDS))

    pipeline = [
        {
            "$vectorSearch": {
                "index": VECTOR_INDEX_NAME,
                "path": VECTOR_FIELD,
                "queryVector": query_vector,
                "numCandidates": 60,
                "limit": limit,
                "filter": {
                    "user_id": {
                        "$eq": user_id
                    }
                }
            }
        },
        {
            "$project": {
                "_id": 0,
                "reference_id": 1,
                "bank_count": 1,
                "razorpay_count": 1,
                "ledger_count": 1,
                "bank_amounts": 1,
                "razorpay_amounts": 1,
                "ledger_amounts": 1,
                "status": 1,
                "explanation": 1,
                "source": 1,
                "similarity_score": {
                    "$meta": "vectorSearchScore"
                }
            }
        }
    ]

    results = reconciliation_collection.aggregate(
        pipeline
    )

    return [
        normalize_record(document)
        for document in results
    ]


# --------------------------------------------------
# MAIN RECORD RETRIEVAL - USER SCOPED
# --------------------------------------------------

def retrieve_records(
    question: str,
    user_id: str,
    limit: int = MAX_RETRIEVED_RECORDS
) -> tuple:

    limit = max(1, min(limit, MAX_RETRIEVED_RECORDS))

    reference_ids = extract_reference_ids(question)
    status = detect_status(question)
    q = question.lower()

    # 1. Exact transaction reference lookup

    if reference_ids:

        query = {
            "user_id": user_id,
            "reference_id": {
                "$in": reference_ids
            }
        }

        records = reconciliation_collection.find(
            query,
            {"_id": 0}
        ).limit(limit)

        return (
            [
                normalize_record(document)
                for document in records
            ],
            "reference_lookup"
        )

    # 2. Exact numerical comparison

    comparison_records = retrieve_comparison_records(
        question,
        limit,
        user_id
    )

    if comparison_records is not None:
        return (
            comparison_records,
            "amount_comparison_filter"
        )

    # 3. Explicit reconciliation status lookup

    if status:

        records = reconciliation_collection.find(
            {
                "user_id": user_id,
                "status": status
            },
            {"_id": 0}
        ).limit(limit)

        return (
            [
                normalize_record(document)
                for document in records
            ],
            "status_filter"
        )

    # 4. General exception lookup

    if any(word in q for word in [
        "exception",
        "exceptions",
        "failed",
        "failure",
        "problem",
        "problems",
        "discrepancy",
        "discrepancies"
    ]):

        records = reconciliation_collection.find(
            {
                "user_id": user_id,
                "status": {"$ne": "matched"}
            },
            {"_id": 0}
        ).limit(limit)

        return (
            [
                normalize_record(document)
                for document in records
            ],
            "exception_filter"
        )

    # 5. Semantic vector retrieval

    try:

        semantic_records = retrieve_semantic_records(
            question,
            user_id,
            limit=min(limit, SEMANTIC_RESULT_LIMIT)
        )

        if semantic_records:
            return (
                semantic_records,
                "semantic_vector_search"
            )

    except Exception as exc:

        print(
            "Semantic retrieval warning:",
            type(exc).__name__,
            str(exc)
        )

    # 6. Keyword fallback

    keyword_records = retrieve_keyword_records(
        question,
        limit,
        user_id
    )

    if keyword_records:
        return (
            keyword_records,
            "keyword_fallback"
        )

    # 7. No relevant records found

    return [], "no_relevant_records"


# --------------------------------------------------
# BUILD RAG CONTEXT - USER SCOPED
# --------------------------------------------------

def build_rag_context(
    question: str,
    user_id: str
) -> dict:

    if not question or not question.strip():
        raise ValueError(
            "Question cannot be empty."
        )

    if not user_id:
        raise ValueError(
            "Authenticated user ID is required."
        )

    question = question.strip()

    summary = get_financial_summary(user_id)

    records, retrieval_method = retrieve_records(
        question,
        user_id
    )

    requested_ids = extract_reference_ids(question)

    found_ids = {
        record["reference_id"].upper()
        for record in records
    }

    not_found_ids = [
        ref for ref in requested_ids
        if ref not in found_ids
    ]

    return {
        "source": "MongoDB Atlas",
        "retrieval_method": retrieval_method,
        "question": question,
        "summary": summary,
        "retrieved_count": len(records),
        "retrieved_records": records,
        "requested_reference_ids": requested_ids,
        "not_found_reference_ids": not_found_ids,
        "available_fields": [
            "reference_id",
            "bank_count",
            "razorpay_count",
            "ledger_count",
            "bank_amounts",
            "razorpay_amounts",
            "ledger_amounts",
            "status",
            "explanation",
            "source",
            "similarity_score",
            "amount_comparison"
        ]
    }

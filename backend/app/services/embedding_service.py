import os
from pathlib import Path

from dotenv import load_dotenv
from google import genai
from google.genai import types

# Load the backend .env file
BACKEND_DIR = Path(__file__).resolve().parents[2]
load_dotenv(dotenv_path=BACKEND_DIR / ".env")

GEMINI_API_KEY = os.getenv("GEMINI_API_KEY")

EMBEDDING_MODEL = "gemini-embedding-001"
EMBEDDING_DIMENSIONS = 3072

if not GEMINI_API_KEY:
    raise ValueError("GEMINI_API_KEY is missing from .env")

client = genai.Client(api_key=GEMINI_API_KEY)


def generate_embedding(
    text: str,
    task_type: str = "RETRIEVAL_DOCUMENT"
) -> list[float]:
    """
    Generate a Gemini embedding for a financial document
    or a user query.
    """

    if not text or not text.strip():
        raise ValueError("Text cannot be empty.")

    result = client.models.embed_content(
        model=EMBEDDING_MODEL,
        contents=text.strip(),
        config=types.EmbedContentConfig(
            task_type=task_type,
            output_dimensionality=EMBEDDING_DIMENSIONS
        )
    )

    if not result.embeddings or not result.embeddings[0].values:
        raise RuntimeError("Gemini returned an empty embedding.")

    vector = result.embeddings[0].values

    if len(vector) != EMBEDDING_DIMENSIONS:
        raise RuntimeError(
            f"Expected {EMBEDDING_DIMENSIONS} dimensions, "
            f"but received {len(vector)}."
        )

    return vector


def generate_query_embedding(question: str) -> list[float]:
    """
    Generate an embedding optimized for retrieval queries.
    """
    return generate_embedding(
        text=question,
        task_type="RETRIEVAL_QUERY"
    )
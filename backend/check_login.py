from getpass import getpass
from app.database.mongodb import users_collection
from app.routes.auth import verify_password

email = input("Enter signup email: ").strip().lower()
user = users_collection.find_one({"email": email})

if not user:
    print("ACCOUNT NOT FOUND")
else:
    password = getpass("Enter your signup password: ")
    if verify_password(password, user.get("password_hash", "")):
        print("PASSWORD MATCHES")
    else:
        print("PASSWORD DOES NOT MATCH")

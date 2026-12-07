import os
from dotenv import load_dotenv
from app import create_app

# Load environment variables from .env and .flaskenv
load_dotenv()

app = create_app()

if __name__ == "__main__":
    # Read host and port from environment, with defaults
    host = os.getenv("HOST", "0.0.0.0")
    port = int(os.getenv("PORT", 5050))
    debug = os.getenv("DEBUG", "False").lower() in ("true", "1", "yes")
    
    app.run(host=host, port=port, debug=debug)

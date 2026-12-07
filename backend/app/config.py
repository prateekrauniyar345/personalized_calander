import os
from dotenv import load_dotenv

load_dotenv()


class Config:
    SQLALCHEMY_DATABASE_URI = os.getenv(
        "DATABASE_URL", "sqlite:///personalized_calendar.sqlite3"
    )
    SQLALCHEMY_TRACK_MODIFICATIONS = False
    CORS_ORIGINS = [
        item.strip()
        for item in os.getenv("CORS_ORIGINS", "http://localhost:3000").split(
            ","
        )
    ]
    AUTH_REQUIRED = os.getenv("AUTH_REQUIRED", "false").lower() == "true"
    MICROSOFT_TENANT_ID = os.getenv("MICROSOFT_TENANT_ID", "common")

    API_TITLE = "Personalized Calendar API"
    API_VERSION = "v1"
    OPENAPI_VERSION = "3.0.3"
    OPENAPI_URL_PREFIX = "/api/v1"
    OPENAPI_SWAGGER_UI_PATH = "/docs"
    OPENAPI_SWAGGER_UI_URL = (
        "https://cdn.jsdelivr.net/npm/swagger-ui-dist/"
    )
    API_SPEC_OPTIONS = {
        "components": {
            "securitySchemes": {
                "BearerAuth": {
                    "type": "http",
                    "scheme": "bearer",
                    "bearerFormat": "JWT",
                },
                "DemoUserHeader": {
                    "type": "apiKey",
                    "in": "header",
                    "name": "X-Demo-User",
                },
            }
        }
    }




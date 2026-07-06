import os

import uvicorn
from app.main import app


if __name__ == "__main__":
    os.environ.setdefault("DEBUG", "false")
    os.environ.setdefault("ENVIRONMENT", "production")
    uvicorn.run(
        app,
        host="127.0.0.1",
        port=8000,
        reload=False,
        workers=1,
        log_level="info",
    )

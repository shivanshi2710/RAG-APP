# Author: Devansh Khare

FROM python:3.11

WORKDIR /app

COPY ./requirements.txt ./
COPY . .

RUN apt-get update && apt-get install -y libgl1
# Install dependencies
RUN pip install --no-cache-dir -r requirements.txt

CMD ["python", "app.py"]

from flask import Flask, jsonify, request
from flask_cors import CORS
import fitz
import sqlite3
import json
from datetime import datetime
import os
app = Flask(__name__)
CORS(app)
DB_PATH = os.path.join(os.path.dirname(__file__), "resumeiq.db")

def get_db_connection():
    connection = sqlite3.connect(DB_PATH)
    connection.row_factory = sqlite3.Row
    return connection


def init_db():
    connection = get_db_connection()

    connection.execute("""
        CREATE TABLE IF NOT EXISTS analyses (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            job_role TEXT NOT NULL,
            job_description TEXT NOT NULL,
            match_score INTEGER,
            matched_skills TEXT,
            missing_skills TEXT,
            strengths TEXT,
            suggestions TEXT,
            created_at TEXT NOT NULL
        )
    """)

    connection.commit()
    connection.close()


init_db()
def save_analysis(role, job_description, analysis):
    connection = get_db_connection()

    connection.execute("""
        INSERT INTO analyses (
            job_role,
            job_description,
            match_score,
            matched_skills,
            missing_skills,
            strengths,
            suggestions,
            created_at
        )
        VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    """, (
        role,
        job_description,
        analysis.get("match_score", 0),
        json.dumps(analysis.get("matched_skills", [])),
        json.dumps(analysis.get("missing_skills", [])),
        json.dumps(analysis.get("strengths", [])),
        json.dumps(analysis.get("suggestions", [])),
        datetime.now().isoformat(timespec="seconds")
    ))

    connection.commit()
    connection.close()

@app.route("/")
def home():
    return jsonify({
        "message": "Welcome to ResumeIQ AI Resume Analyzer!",
        "status": "Backend is running successfully"
    })

@app.route("/api/health")
def health():
    return jsonify({
        "status": "healthy",
        "application": "ResumeIQ",
        "message": "Flask backend is connected and ready"
    })
@app.route("/api/extract-resume", methods=["POST"])
def extract_resume():
    try:
        if "resume" not in request.files:
            return jsonify({"error": "No resume file uploaded"}), 400

        file = request.files["resume"]

        if not file.filename.lower().endswith(".pdf"):
            return jsonify({"error": "Please upload a PDF file"}), 400

        pdf_data = file.read()

        if len(pdf_data) > 5 * 1024 * 1024:
            return jsonify({"error": "PDF must be smaller than 5 MB"}), 400

        document = fitz.open(stream=pdf_data, filetype="pdf")

        extracted_text = ""

        for page in document:
            extracted_text += page.get_text() + "\n"

        page_count = len(document)
        document.close()

        if not extracted_text.strip():
            return jsonify({
                "error": "No readable text found in this PDF"
            }), 400

        return jsonify({
            "message": "Resume text extracted successfully",
            "page_count": page_count,
            "extracted_text": extracted_text
        })

    except Exception as error:
        return jsonify({"error": str(error)}), 500
import json
from urllib.request import Request, urlopen

@app.route("/api/analyze-resume", methods=["POST"])
def analyze_resume():
    data = request.get_json(silent=True) or {}

    resume_text = data.get("resume_text", "")
    job_role = data.get("job_role", "")
    job_description = data.get("job_description", "")

    if not all(isinstance(value, str) and value.strip()
               for value in [resume_text, job_role, job_description]):
        return jsonify({"error": "All three fields are required"}), 400

    prompt = f"""
    You are an expert Applicant Tracking System (ATS) resume evaluator.

    Analyze the candidate's resume against the given job description.

    IMPORTANT RULES:
    1. Use only information explicitly supported by the resume.
    2. Never assume the candidate has a skill without evidence.
    3. A skill must NEVER appear in both matched_skills and missing_skills.
    4. Avoid duplicate skills and similar phrases.
    5. Group related skills into one clear skill name.
    6. Evaluate required skills more heavily than preferred skills.
    7. Do not confuse general knowledge with practical project experience.
    8. Give realistic and evidence-based feedback.

    SKILL CLASSIFICATION:
    - matched_skills: Skills clearly demonstrated in the resume.
    - missing_skills: Important job skills not demonstrated in the resume.
    - Never place the same skill in both lists.
    - Avoid duplicate skills.

    Return ONLY a valid JSON object:

    {{
        "match_score": 0,
        "matched_skills": [],
        "missing_skills": [],
        "strengths": [],
        "suggestions": []
    }}

    SCORING GUIDELINES:
    - Give more importance to required skills.
    - Consider preferred skills as additional advantages.
    - Keep the score between 0 and 100.
    - Do not give an artificially high score.

    Target Role:
    {job_role}

    Job Description:
    {job_description}

    Resume:
    {resume_text}
    """

    payload = {
        "model": "qwen2.5:3b",
        "prompt": prompt,
        "format": "json",
        "stream": False
    }
    try:
        req = Request(
            "http://localhost:11434/api/generate",
            data=json.dumps(payload).encode("utf-8"),
            headers={"Content-Type": "application/json"},
            method="POST"
        )

        with urlopen(req, timeout=180) as response:
            result = json.load(response)

        analysis = json.loads(result["response"])

# Save analysis results into SQLite
        save_analysis(job_role, job_description, analysis)

        return jsonify({
    "message": "Resume analysis completed and saved successfully",
    "analysis": analysis
})

    except Exception as error:
        return jsonify({"error": str(error)}), 500   
@app.route("/api/analyses", methods=["GET"])
def get_analyses():
    connection = get_db_connection()

    rows = connection.execute("""
        SELECT *
        FROM analyses
        ORDER BY id DESC
    """).fetchall()

    connection.close()

    analyses = []

    for row in rows:
        item = dict(row)

        item["matched_skills"] = json.loads(item["matched_skills"] or "[]")
        item["missing_skills"] = json.loads(item["missing_skills"] or "[]")
        item["strengths"] = json.loads(item["strengths"] or "[]")
        item["suggestions"] = json.loads(item["suggestions"] or "[]")

        analyses.append(item)

    return jsonify({"analyses": analyses})
if __name__ == "__main__":
    app.run(debug=True, port=5000)

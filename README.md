# React + Vite
# ResumeIQ – AI-Powered Resume Analyzer

ResumeIQ is an AI-powered resume analysis application designed to help job seekers evaluate their resumes against specific job descriptions. It provides insights into skill matching, missing skills, job compatibility, and career improvement opportunities.

## Features

- **Resume Upload:** Upload resumes in PDF format.
- **Resume Parsing:** Extract relevant information and skills from uploaded resumes.
- **Job Description Analysis:** Compare resumes against specific job descriptions.
- **Job Match Score:** Calculate a compatibility score based on resume and job requirements.
- **Matched Skills:** Identify skills that match the target job.
- **Missing Skills:** Highlight skills that candidates need to improve.
- **Career Insights:** Provide useful information to improve career readiness.
- **Dashboard:** View resume analysis results and career progress.

## Technologies Used

### Frontend
- React.js
- JavaScript
- HTML5
- CSS3
- Vite
- Axios

### Backend
- Python
- Flask
- Flask-CORS
- PyMuPDF

### Database
- SQLite

## Project Structure

```text
ResumeIQ/
│
├── backend/
│   ├── app.py
│   ├── requirements.txt
│   └── other backend files
│
├── public/
│
├── src/
│   ├── App.jsx
│   ├── App.css
│   ├── api.js
│   ├── index.css
│   └── main.jsx
│
├── package.json
├── package-lock.json
├── index.html
├── .gitignore
└── README.md
```

## Installation and Setup

### 1. Clone the Repository

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
cd ResumeIQ
```

### 2. Install Frontend Dependencies

```bash
npm install
```

### 3. Set Up the Backend

```bash
cd backend
python -m venv venv
```

Activate the virtual environment on Windows:

```powershell
.\venv\Scripts\Activate.ps1
```

Install Python dependencies:

```bash
pip install -r requirements.txt
```

### 4. Start the Flask Backend

```bash
python app.py
```

### 5. Start the React Frontend

Open another terminal in the main project folder and run:

```bash
npm run dev
```

Open the local URL displayed by Vite in your browser.

## Application Workflow

1. Upload your resume in PDF format.
2. Enter the target job role.
3. Provide the corresponding job description.
4. Submit the resume for analysis.
5. View the job match score, matched skills, and missing skills.
6. Explore career insights and identify areas for improvement.

## Future Enhancements

- Advanced AI-based resume recommendations.
- More detailed career guidance.
- Support for additional resume formats.
- Integration with job recommendation platforms.

## Author

Developed as a full-stack AI-powered career assistance project.

**ResumeIQ – Analyze Your Resume. Understand Your Skills. Improve Your Career.**
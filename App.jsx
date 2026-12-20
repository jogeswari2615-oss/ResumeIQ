import { extractResumeText, analyzeResume, getAnalyses } from "./services/api";
import { useEffect, useState } from "react";

import { checkBackendHealth } from "./services/api";
import {
  LayoutDashboard, FileSearch, History, TrendingUp, BookOpen,
  UploadCloud, FileText, Sparkles, Target, BrainCircuit,
  ShieldCheck, CheckCircle2, ArrowRight, Menu, X, BriefcaseBusiness,
  Lightbulb, Award, Zap, Code, ChartNoAxesCombined
} from "lucide-react";

const navItems = [
  { label: "Overview", icon: LayoutDashboard },
  { label: "Resume Analyzer", icon: FileSearch },
  { label: "My Analyses", icon: History },
  { label: "Career Insights", icon: TrendingUp },
  { label: "How It Works", icon: BookOpen },
];

function App() {
  const [extractedText, setExtractedText] = useState("");
  const [analysis, setAnalysis] = useState(null);
  const [activePage, setActivePage] = useState("Resume Analyzer");
  const [savedAnalyses, setSavedAnalyses] = useState([]);
  const [historyLoading, setHistoryLoading] = useState(false);
  const [selectedAnalysis, setSelectedAnalysis] = useState(null);
  const [file, setFile] = useState(null);
  const [role, setRole] = useState("");
  const [jobDescription, setJobDescription] = useState("");
  const [notice, setNotice] = useState("");
  const [menuOpen, setMenuOpen] = useState(false);
const [backendStatus, setBackendStatus] = useState("Checking...");

useEffect(() => {
  checkBackendHealth()
    .then(() => {
      setBackendStatus("Connected");
      console.log("ResumeIQ backend connected successfully!");
    })
    .catch(() => {
      setBackendStatus("Disconnected");
      console.log("ResumeIQ backend connection failed!");
    });
}, []);

useEffect(() => {
  const fetchAnalyses = async () => {
    try {
      setHistoryLoading(true);

      const data = await getAnalyses();
      setSavedAnalyses(data.analyses);

    } catch (error) {
      console.error("Error fetching analysis history:", error);
    } finally {
      setHistoryLoading(false);
    }
  };

  if (
    activePage === "My Analyses" ||
    activePage === "Career Insights" ||
    activePage === "Overview"
  ) {
    fetchAnalyses();
  }
}, [activePage]);
  const handleFile = (selectedFile) => {
    if (!selectedFile) return;
    if (selectedFile.type !== "application/pdf") {
      setNotice("Please upload a PDF file only.");
      return;
    }
    if (selectedFile.size > 5 * 1024 * 1024) {
      setNotice("Your PDF must be smaller than 5 MB.");
      return;
    }
    setFile(selectedFile);
    setNotice("");
    console.log("Uploaded file:", selectedFile);
console.log("File name:", selectedFile.name);
console.log("File size:", selectedFile.size);
  };

  const handleAnalyze = async () => {
  if (!file) return setNotice("Please upload your resume first.");
  if (!role.trim()) return setNotice("Please enter your target job role.");

  if (!jobDescription.trim()) {
    return setNotice("Please enter the job description.");
  }

  try {
    setAnalysis(null);
    setNotice("Extracting resume text...");

    const result = await extractResumeText(file);
    setExtractedText(result.extracted_text);

    setNotice("AI is analyzing your resume. Please wait...");

    const response = await analyzeResume(
      result.extracted_text,
      role,
      jobDescription
    );

    setAnalysis(response.analysis);
    setNotice("Resume analysis completed successfully!");

    console.log("AI Analysis Result:", response.analysis);

  } catch (error) {
    console.error("Analysis failed:", error);

    setNotice(
      error.response?.data?.error || "Resume analysis failed. Please try again."
    );
  }
};

  const pageContent = () => {
    if (activePage === "My Analyses") {

  if (selectedAnalysis) {
    return (
      <div className="analysis-details">
        <button onClick={() => setSelectedAnalysis(null)}>
          ← Back to History
        </button>

        <h2>{selectedAnalysis.job_role}</h2>

        <h1>{selectedAnalysis.match_score}% Match Score</h1>

        <h3>Matched Skills</h3>
        <ul>
          {selectedAnalysis.matched_skills.map((skill, index) => (
            <li key={index}>{skill}</li>
          ))}
        </ul>

        <h3>Missing Skills</h3>
        <ul>
          {selectedAnalysis.missing_skills.map((skill, index) => (
            <li key={index}>{skill}</li>
          ))}
        </ul>

        <h3>Strengths</h3>
        <ul>
          {selectedAnalysis.strengths.map((strength, index) => (
            <li key={index}>{strength}</li>
          ))}
        </ul>

        <h3>Improvement Suggestions</h3>
        <ul>
          {selectedAnalysis.suggestions.map((suggestion, index) => (
            <li key={index}>{suggestion}</li>
          ))}
        </ul>

        <h3>Job Description</h3>
        <p>{selectedAnalysis.job_description}</p>
      </div>
    );
  }

  return (
    <div className="history-section">
      <h2>Your Analysis History</h2>
      <p>View your previously analyzed resumes and job matches.</p>

      {historyLoading ? (
        <p>Loading your analysis history...</p>
      ) : savedAnalyses.length === 0 ? (
        <p>No analyses found. Analyze your first resume!</p>
      ) : (
        <div className="history-list">
          {savedAnalyses.map((item) => (
            <div
  className="history-card"
  key={item.id}
  onClick={() => {
  console.log("History card clicked:", item);
  setSelectedAnalysis(item);
}}
>
              <h3>{item.job_role}</h3>

              <h2>{item.match_score}% Match</h2>

              <p>
                Analysis Date:{" "}
                {new Date(item.created_at).toLocaleDateString()}
              </p>

              <p>
                Matched Skills: {item.matched_skills.length}
              </p>

              <p>
                Missing Skills: {item.missing_skills.length}
              </p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
    if (activePage === "Career Insights") {
  const totalAnalyses = savedAnalyses.length;

  const averageScore = totalAnalyses > 0
    ? Math.round(
        savedAnalyses.reduce(
          (total, item) => total + Number(item.match_score || 0), 0
        ) / totalAnalyses
      )
    : 0;

  const skillFrequency = {};

  savedAnalyses.forEach((item) => {
    (item.missing_skills || []).forEach((skill) => {
      skillFrequency[skill] = (skillFrequency[skill] || 0) + 1;
    });
  });

  const topSkillGaps = Object.entries(skillFrequency)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5);

  return (
    <div className="career-insights">

      <div className="page-heading">
        <div>
          <span className="eyebrow">YOUR CAREER DASHBOARD</span>
          <h1>Career <span>Insights</span></h1>
          <p>Understand your progress and discover skills to improve your career readiness.</p>
        </div>
        <div className="heading-icon">
          <TrendingUp size={30} />
        </div>
      </div>

      <div className="stats-grid">
        <Stat
          icon={FileText}
          label="Resumes Analyzed"
          value={totalAnalyses}
        />

        <Stat
          icon={Target}
          label="Average Match Score"
          value={`${averageScore}%`}
        />

        <Stat
          icon={TrendingUp}
          label="Skills to Improve"
          value={Object.keys(skillFrequency).length}
        />
      </div>

      <div className="panel career-panel">
        <h2>Most Common Skill Gaps</h2>
        <p>Skills frequently missing from your saved resume analyses.</p>

        {totalAnalyses === 0 ? (
          <p>Analyze your first resume to discover your skill gaps.</p>
        ) : topSkillGaps.length === 0 ? (
          <p>No missing skills found in your saved analyses!</p>
        ) : (
          <div className="skill-gap-list">
            {topSkillGaps.map(([skill, count]) => (
              <div className="skill-gap-item" key={skill}>
                <span>{skill}</span>
                <span>{count} {count === 1 ? "time" : "times"}</span>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="panel career-panel">
        <h2>Career Progress</h2>
        <p>Your saved resume analysis performance.</p>

        {totalAnalyses === 0 ? (
          <p>Your career progress will appear after your first analysis.</p>
        ) : (
          <div className="career-progress">
            <h3>{averageScore}%</h3>
            <p>Average job match score across {totalAnalyses} analyses.</p>
          </div>
        )}
      </div>
      <div className="panel career-panel">
        <h2>Recommended Career Paths</h2>
        <p>Explore career opportunities based on your technical skills and project experience.</p>

        <div className="career-path-list">

          <div className="career-path-card">
            <div className="career-path-icon">
              <Code size={24} />
            </div>
            <div>
              <h3>Python Full Stack Developer</h3>
              <p>Build on your Python, React, Flask, Django and database experience.</p>
              <span>Focus: REST APIs, deployment and web security</span>
            </div>
          </div>

          <div className="career-path-card">
            <div className="career-path-icon">
              <BrainCircuit size={24} />
            </div>
            <div>
              <h3>AI Developer</h3>
              <p>Combine your full-stack development background with AI integration.</p>
              <span>Focus: LLMs, Generative AI and AI applications</span>
            </div>
          </div>

          <div className="career-path-card">
            <div className="career-path-icon">
              <ChartNoAxesCombined size={24} />
            </div>
            <div>
              <h3>Machine Learning Engineer</h3>
              <p>Develop your knowledge of data processing and predictive models.</p>
              <span>Focus: NumPy, Pandas, Scikit-learn and model building</span>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}
    if (activePage === "How It Works") {
      return <HowItWorks />;
    }
   if (activePage === "Overview") {
  return (
    <Overview
      onStart={() => setActivePage("Resume Analyzer")}
      savedAnalyses={savedAnalyses}
    />
  );
}
    return (
      <>
        <div className="page-heading">
          <div>
            <span className="eyebrow"><Sparkles size={14} /> AI-POWERED CAREER TOOL</span>
            <h1>Analyze Your <span>Resume</span></h1>
            <p>Understand your strengths, identify skill gaps, and move closer to your dream job.</p>
          </div>
          <div className="heading-icon"><BrainCircuit size={30} /></div>
        </div>

        <div className="stats-grid">
  <Stat
    icon={FileText}
    label="Resumes Analyzed"
    value={savedAnalyses.length}
  />

  <Stat
    icon={Target}
    label="Average Match Score"
    value={
      savedAnalyses.length > 0
        ? `${Math.round(
            savedAnalyses.reduce(
              (total, item) => total + Number(item.match_score || 0),
              0
            ) / savedAnalyses.length
          )}%`
        : "0%"
    }
  />

  <Stat
    icon={TrendingUp}
    label="Skills Identified"
    value={new Set(
      savedAnalyses.flatMap(item =>
        (item.matched_skills || []).map(skill => skill.toLowerCase())
      )
    ).size}
  />
</div>

        <div className="workspace-grid">
          <section className="panel upload-panel">
            <div className="section-title">
              <div><span className="step-number">01</span><h2>Upload Your Resume</h2></div>
              <span className="required-label">Required</span>
            </div>
            <label className="upload-area" htmlFor="resume-file">
              <input id="resume-file" type="file" accept=".pdf,application/pdf"
                onChange={(e) => handleFile(e.target.files[0])} hidden />
              <div className="upload-icon"><UploadCloud size={30} /></div>
              <h3>{file ? file.name : "Drop your resume here"}</h3>
              <p>{file ? "Your PDF is ready for analysis" : "or click to browse files from your computer"}</p>
              <span className="browse-button">{file ? "Change PDF" : "Browse Files"}</span>
              <small>PDF format only · Maximum size 5 MB</small>
            </label>
            {file && <div className="file-success"><CheckCircle2 size={17} /> {file.name} <button onClick={() => setFile(null)}>Remove</button></div>}

            <div className="form-section">
              <div className="section-title">
                <div><span className="step-number">02</span><h2>Target Job Role</h2></div>
              </div>
              <label htmlFor="job-role">Which position are you applying for?</label>
              <div className="input-wrap"><BriefcaseBusiness size={18} /><input id="job-role" value={role} onChange={(e) => setRole(e.target.value)} placeholder="e.g. Python Developer, Data Analyst, AI Engineer" /></div>
            </div>

            <div className="form-section">
              <div className="section-title">
                <div><span className="step-number">03</span><h2>Job Description</h2></div>
              </div>
              <label htmlFor="job-description">Paste the job description below</label>
              <textarea id="job-description" value={jobDescription} onChange={(e) => setJobDescription(e.target.value)} placeholder="Paste the job requirements, responsibilities, and required skills here..." rows={6} />
            </div>

            {notice && <div className="notice"><Lightbulb size={17} /> {notice}</div>}

            <button className="analyze-button" onClick={handleAnalyze}>
              <Sparkles size={18} /> Analyze My Resume <ArrowRight size={18} />
            </button>
            <p className="privacy-note"><ShieldCheck size={15} /> Your resume stays private and secure.</p>
          </section>

          <aside className="right-column">
            <div className="panel feature-panel">
              <span className="eyebrow">WHAT YOU'LL GET</span>
              <h2>More than just a resume score.</h2>
              <p>Get meaningful insights to improve your chances of landing an interview.</p>
              <Feature icon={Target} title="Job Match Score" text="See how closely your resume matches the target role." />
              <Feature icon={BrainCircuit} title="AI Skill Analysis" text="Identify your existing and missing skills." />
              <Feature icon={Lightbulb} title="Smart Suggestions" text="Get practical recommendations to improve your resume." />
              <Feature icon={Award} title="Professional Summary" text="Discover ways to strengthen your professional profile." />
            </div>
            <div className="panel process-panel">
              <h3><Zap size={17} /> Your analysis journey</h3>
              <div className="process-step"><span>1</span><div><b>Upload resume</b><small>Share your PDF resume</small></div></div>
              <div className="process-step"><span>2</span><div><b>Add job details</b><small>Choose your target position</small></div></div>
              <div className="process-step"><span>3</span><div><b>Get AI insights</b><small>Understand your job readiness</small></div></div>
            </div>
          </aside>
        </div>
      </>
    );
  };

  return (
    <div className="app-shell">
      <aside className={`sidebar ${menuOpen ? "sidebar-open" : ""}`}>
        <div className="brand">
          <div className="brand-mark"><BrainCircuit size={24} /></div>
          <div><b>Resume<span>IQ</span></b><small>SMART CAREER ANALYSIS</small></div>
          <button className="close-menu" onClick={() => setMenuOpen(false)}><X /></button>
        </div>
        <div className="nav-label">WORKSPACE</div>
        <nav>
          {navItems.map((item) => {
            const Icon = item.icon;
            return <button key={item.label} className={`nav-item ${activePage === item.label ? "active" : ""}`}
              onClick={() => { setActivePage(item.label); setMenuOpen(false); }}>
              <Icon size={19} /><span>{item.label}</span>
              {activePage === item.label && <span className="active-dot" />}
            </button>;
          })}
        </nav>
        <div className="sidebar-bottom">
          <div className="sidebar-tip"><Sparkles size={19} /><b>Build a stronger career.</b><p>Small improvements today can create big opportunities tomorrow.</p></div>
          <div className="profile"><div className="avatar">R</div><div><b>ResumeIQ User</b><small>Career Workspace</small></div></div>
        </div>
      </aside>

      <main className="main-content">
        <header className="topbar">
          <button className="mobile-menu" onClick={() => setMenuOpen(true)}><Menu /></button>
          <div><span className="breadcrumb">Workspace /</span> <b>{activePage}</b></div>
          <div className="top-status"><span className="status-dot" /> AI WORKSPACE</div>
        </header>
        <div className="content-area">
  {pageContent()}

  {analysis && activePage === "Resume Analyzer" && (
    <div className="results-dashboard">
      <h2>AI Resume Analysis Results</h2>

     <div className="result-card">
  <h3>Job Match Score</h3>

  <div
    className="score-ring"
    style={{
      background: `conic-gradient(
        #d4af37 ${analysis.match_score}%,
        #5c0620 ${analysis.match_score}%
      )`
    }}
  >
    <div className="score-inner">
      <strong>{analysis.match_score}%</strong>
      <small>Match Score</small>
    </div>
  </div>

  <p className="score-message">
    {analysis.match_score >= 80
      ? "Excellent Match"
      : analysis.match_score >= 60
      ? "Good Match"
      : "Needs Improvement"}
  </p>
</div>

      <div className="result-card">
        <h3>Matched Skills</h3>
        <ul>
          {analysis.matched_skills?.map((skill, index) => (
            <li key={index}>{skill}</li>
          ))}
        </ul>
      </div>

      <div className="result-card">
        <h3>Missing Skills</h3>
        <ul>
          {analysis.missing_skills?.map((skill, index) => (
            <li key={index}>{skill}</li>
          ))}
        </ul>
      </div>

      <div className="result-card">
        <h3>Resume Strengths</h3>
        <ul>
          {analysis.strengths?.map((item, index) => (
            <li key={index}>{item}</li>
          ))}
        </ul>
      </div>

      <div className="result-card">
        <h3>Improvement Suggestions</h3>
        <ul>
          {analysis.suggestions?.map((item, index) => (
            <li key={index}>{item}</li>
          ))}
        </ul>
      </div>
    </div>
  )}
</div>
        <footer>© 2026 ResumeIQ <span>Designed to move your career forward.</span></footer>
      </main>
      {menuOpen && <div className="menu-overlay" onClick={() => setMenuOpen(false)} />}
    </div>
  );
}

function Stat({ icon: Icon, label, value }) {
  return <div className="stat-card"><div className="stat-icon"><Icon size={20} /></div><div><small>{label}</small><h2>{value}</h2></div></div>;
}

function Feature({ icon: Icon, title, text }) {
  return <div className="feature-item"><div className="feature-icon"><Icon size={19} /></div><div><b>{title}</b><p>{text}</p></div></div>;
}

function EmptyPage({ icon: Icon, title, description }) {
  return <div className="empty-page"><div className="empty-icon"><Icon size={35} /></div><h1>{title}</h1><p>{description}</p><span>Coming soon</span></div>;
}
function Overview({ onStart, savedAnalyses }) {

  const totalAnalyses = savedAnalyses.length;

  const uniqueSkills = new Set();

  savedAnalyses.forEach((item) => {
    (item.matched_skills || []).forEach((skill) => {
      uniqueSkills.add(skill.toLowerCase());
    });
  });

  const skillsIdentified = uniqueSkills.size;

  const careerInsights = savedAnalyses.reduce((total, item) => {
    return total +
      (item.missing_skills?.length || 0) +
      (item.suggestions?.length || 0);
  }, 0);

  return (
    <div className="simple-page">
      <span className="eyebrow">
        <Sparkles size={14} /> WELCOME TO RESUMEIQ
      </span>

      <h1>Your career journey starts <span>here.</span></h1>

      <p>
        Make your resume stronger with AI-powered insights and job-specific recommendations.
      </p>

      <button className="analyze-button" onClick={onStart}>
        Start Resume Analysis <ArrowRight size={18} />
      </button>

      <div className="overview-cards">
        <Stat
          icon={FileText}
          label="Analyses completed"
          value={totalAnalyses}
        />

        <Stat
          icon={Target}
          label="Skills identified"
          value={skillsIdentified}
        />

        <Stat
          icon={TrendingUp}
          label="Career insights"
          value={careerInsights}
        />
      </div>
    </div>
  );
}

function HowItWorks() {
  const steps = [
    ["01", "Upload your resume", "Upload your existing resume in PDF format."],
    ["02", "Choose your target role", "Enter the job title and paste the job description."],
    ["03", "AI analyzes your profile", "Our analysis engine extracts and evaluates your resume information."],
    ["04", "Get actionable insights", "Review your match score, strengths, missing skills and improvement suggestions."]
  ];
  return <div className="simple-page"><span className="eyebrow"><BookOpen size={14} /> SIMPLE PROCESS</span><h1>How <span>ResumeIQ</span> works</h1><p>Four simple steps to understand and improve your job readiness.</p><div className="steps-grid">{steps.map(([number,title,text]) => <div className="step-card" key={number}><span>{number}</span><h3>{title}</h3><p>{text}</p></div>)}</div></div>;
}

export default App;

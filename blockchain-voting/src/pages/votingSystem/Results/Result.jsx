import { useState, useEffect } from "react";
import { Container } from "react-bootstrap";
// import "./Result.css";

// eslint-disable-next-line react/prop-types
const Results = ({ candidates }) => {
  const [userVotes, setUserVotes] = useState({});
  const [results, setResults] = useState({});

  useEffect(() => {
    setUserVotes(JSON.parse(localStorage.getItem("userVotes")) || {});
    setResults(JSON.parse(localStorage.getItem("electionResults")) || {});
  }, []);

  const getCandidateName = (id) => {
    for (const category of Object.values(candidates)) {
      const candidate = category.find(c => c.id === id);
      if (candidate) return candidate.name;
    }
  };

  return (
    <Container className="results1-container">
      <h1 className="main1-header">Election Results</h1>
      
      <div className="user-vote">
        <h2>Your Votes</h2>
        <ul>
          {Object.entries(userVotes).map(([category, candidateId]) => (
            <li key={category}>
              {category.charAt(0).toUpperCase() + category.slice(1)}: {getCandidateName(candidateId)}
            </li>
          ))}
        </ul>
      </div>

      <div className="total-results">
        <h2>Total Election Results</h2>
        <ul>
          {Object.entries(results).map(([candidateId, count]) => (
            <li key={candidateId}>
              {getCandidateName(Number(candidateId))}: {count} votes
            </li>
          ))}
        </ul>
      </div>
    </Container>
  );
};

export default Results;

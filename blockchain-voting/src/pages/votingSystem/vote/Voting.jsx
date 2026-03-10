/* eslint-disable react/prop-types */
import { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Button, Spinner, Alert } from 'react-bootstrap';
import VotingService from './component/VotingService';
// import { submitVotesToBlockchain } from './component/VotingStatusControl';

import './Voting.css';

const Voting = () => {
  const [selectedVotes, setSelectedVotes] = useState({
    male: null,
    female: null,
    general: null,
  });
  const [submitted, setSubmitted] = useState(false);
  const [candidates, setCandidates] = useState({
    male: {},
    female: {},
    general: {},
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [voterInfo, setVoterInfo] = useState(null);
  const [verificationLoading, setVerificationLoading] = useState(true);

  useEffect(() => {
    const fetchVoterInfoAndCandidates = async () => {
      try {
        setVerificationLoading(true);
        const voterData = await VotingService.getCurrentVoterInfo();

        if (voterData?.error?.includes('Unauthorized')) {
          window.location.href = '/login';
          return;
        }

        setVoterInfo(voterData);

        if (voterData?.department) {
          await loadCandidatesByDepartment(voterData.department);
        }
      } catch (err) {
        if (err.message.includes('Unauthorized')) {
          window.location.href = '/login';
        } else {
          setError(err.message);
        }
      } finally {
        setVerificationLoading(false);
      }
    };

    fetchVoterInfoAndCandidates();
  }, []);

  const loadCandidatesByDepartment = async (department) => {
    try {
      setLoading(true);
      const candidatesData = await VotingService.fetchCandidatesByDepartment(department);

      // Ensure we only show verified candidates
      const verifiedCandidates = {
        male: {},
        female: {},
        general: {},
      };

      // Filter for verified candidates only
      Object.entries(candidatesData).forEach(([category, positions]) => {
        verifiedCandidates[category] = {};
        Object.entries(positions).forEach(([position, candidateList]) => {
          verifiedCandidates[category][position] = candidateList.filter((candidate) =>
            candidate.isVerified !== false 
          );
        });
      });

      setCandidates(verifiedCandidates);
      setError(null);
    } catch (err) {
      console.error('Error loading candidates:', err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleVote = (category, candidateId) => {
    setSelectedVotes((prev) => ({
      ...prev,
      [category]: prev[category] === candidateId ? null : candidateId,
    }));
  };

  // const handleSubmit = async () => {
  //   if (!voterInfo?.isVerified) {
  //     alert('You are not verified to vote. Please contact administration.');
  //     return;
  //   }
  
  //   if (Object.values(selectedVotes).some((v) => v === null)) {
  //     alert('Please select one candidate in each category');
  //     return;
  //   }
  
  //   try {
  //     // Step 1: Submit to blockchain
  //     const blockchainResult = await submitVotesToBlockchain(selectedVotes);
  //     if (!blockchainResult.success) {
  //       throw new Error(blockchainResult.error || 'Blockchain vote failed');
  //     }
  
  //     // Step 2: Submit to backend
  //     await VotingService.submitVotes(selectedVotes);
  //     setSubmitted(true);
  //   } catch (err) {
  //     console.error('Vote submission error:', err);
  //     alert('Vote submission failed. Please try again.');
  //   }
  // };
  
const handleSubmit = async () => {
  if (!voterInfo?.isVerified) {
    alert('You are not verified to vote. Please contact administration.');
    return;
  }

  if (Object.values(selectedVotes).some((v) => v === null)) {
    alert('Please select one candidate in each category.');
    return;
  }

  try {
   const candidateIds = Object.values(selectedVotes); 
    // const candidateIds = Object.values(selectedVotes).map((id) => parseInt(id));

    // Submit votes directly to the backend (simulate voting)
    const response = await VotingService.simulateVote(candidateIds);

    if (!response?.success) {
      throw new Error(response.message || 'Vote recording failed.');
    }

    setSubmitted(true);
    alert('Your vote has been successfully recorded.');
  } catch (err) {
    console.error('Vote submission error:', err);
    alert('Vote submission failed. Please try again.');
  }
};

  const renderCandidateCard = (category, candidate) => (
    <Card
      key={candidate._id}
      className={`candidate-card ${selectedVotes[category] === candidate._id ? 'selected' : ''}`}
      onClick={() => handleVote(category, candidate._id)}
    >
      <div className="card-img-container">
        <Card.Img
          variant="top"
          src={candidate.imageUrl || '/default-profile.jpg'}
          onError={(e) => {
            e.target.src = '/default-profile.jpg';
          }}
          className="candidate-image"
        />
      </div>
      <Card.Body>
        <Card.Title className="card-title">{candidate.name}</Card.Title>
        <Card.Text className="card-text">
          Reg: {candidate.registrationNumber}
          <br />
          {candidate.department}
        </Card.Text>
        <Button
          variant={selectedVotes[category] === candidate._id ? 'success' : 'outline-primary'}
          size="sm"
          className="w-100 mt-2"
          disabled={!voterInfo?.isVerified}
        >
          {selectedVotes[category] === candidate._id ? 'Selected ✓' : 'Select Candidate'}
        </Button>
      </Card.Body>
    </Card>
  );

  // function to render candidates grouped in rows of 3
  const renderCandidatesInGroups = (category, position, candidatesList) => {
    const groups = [];
    for (let i = 0; i < candidatesList.length; i += 3) {
      groups.push(candidatesList.slice(i, i + 3));
    }

    return groups.map((group, index) => (
      <Row className="candidate-row" key={`${position}-group-${index}`}>
        {group.map((candidate) => (
          <Col xs={12} sm={6} md={4} key={candidate._id}>
            {renderCandidateCard(category, candidate)}
          </Col>
        ))}
      </Row>
    ));
  };

  // Render a category section (Male, Female, General)
  // eslint-disable-next-line no-unused-vars
  const renderCategorySection = (category, title) => {
    const positions = candidates[category] || {};
    const hasPositions = Object.values(positions).some((list) => list.length > 0);

    if (!hasPositions) return null;

    return (
      <section className="category-section mb-5">
        <h2 className="section-title mb-4">{title}</h2>
        {Object.entries(positions).map(
          ([position, candidatesList]) => candidatesList.length > 0 && renderCandidatesInGroups(category, position, candidatesList)
        )}
      </section>
    );
  };

  // Loading and error states
  if (verificationLoading) return <LoadingScreen text="Verifying voter information..." />;
  if (!voterInfo) return <AuthAlert title="Not Logged In" text="Please log in to access the voting system." />;
  if (!voterInfo.isVerified) return <AuthAlert title="Voter Not Verified" text="Please contact administration for verification." />;
  if (loading) return <LoadingScreen text={`Loading candidates for ${voterInfo.department}...`} />;
  if (error) return <ErrorAlert error={error} retry={() => loadCandidatesByDepartment(voterInfo.department)} />;
  if (submitted) return <VoteConfirmation />;

  return (
    <div className="voting-interface">
      <Container>
        <h2 className="election-title">Vote for Your Department Representatives</h2>

        {verificationLoading || loading ? (
          <div className="text-center my-5">
            <Spinner animation="border" variant="success" />
          </div>
        ) : error ? (
          <Alert variant="danger">{error}</Alert>
        ) : (
          <>
            {Object.entries(candidates).map(([category, positions]) => (
              <div className="category-section" key={category}>
            {/*<h3 className="section-title">{category.toUpperCase()} CANDIDATES</h3> */}
                {Object.entries(positions).map(([position, candidateList]) => (
                  <div key={position}>
                    <h3 className="position-title">{position}</h3>
                    {renderCandidatesInGroups(category, position, candidateList)}
                  </div>
                ))}
              </div>
            ))}

            {!submitted ? (
              <div className="text-center">
                <Button
                  className="submit-button"
                  onClick={handleSubmit}
                  disabled={Object.values(selectedVotes).some((v) => v === null)}
                >
                  Submit Vote
                </Button>
              </div>
            ) : (
              <Alert variant="success" className="text-center mt-4">
                Your vote has been submitted successfully!
              </Alert>
            )}
          </>
        )}
      </Container>
    </div>
  );
};

// Helper components
const LoadingScreen = ({ text }) => (
  <Container className="py-5 text-center">
    <Spinner animation="border" role="status" variant="light" />
    <p className="mt-3">{text}</p>
  </Container>
);

const AuthAlert = ({ title, text }) => (
  <Container className="py-5">
    <Alert variant="warning" className="text-center">
      <h4>{title}</h4>
      <p>{text}</p>
    </Alert>
  </Container>
);

const ErrorAlert = ({ error, retry }) => (
  <Container className="py-5">
    <Alert variant="danger" className="text-center">
      <h4>Error Loading Candidates</h4>
      <p>{error}</p>
      <Button onClick={retry}>Retry</Button>
    </Alert>
  </Container>
);

const VoteConfirmation = () => (
  <Container className="py-5 text-center">
    <Alert variant="success">Your vote has been successfully submitted!</Alert>
  </Container>
);

export default Voting;

/* eslint-disable react/prop-types */
import { useEffect, useState } from 'react';
import { Container, Row, Col, Card, Spinner, Alert } from 'react-bootstrap';
import VotingService from './component/VotingService';
import './results.css';

const Results = () => {
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchResults = async () => {
      try {
        const data = await VotingService.fetchResults();
        setResults(data);
      } catch (err) {
        setError(err.message || 'Failed to load results');
      } finally {
        setLoading(false);
      }
    };

    fetchResults();
  }, []);

  const groupByPosition = () => {
    const grouped = {};
    results.forEach((candidate) => {
      const pos = candidate.position || 'Uncategorized';
      if (!grouped[pos]) grouped[pos] = [];
      grouped[pos].push(candidate);
    });
    return grouped;
  };

  const groupedResults = groupByPosition();

  if (loading) return <LoadingScreen text="Loading election results..." />;
  if (error) return <ErrorAlert error={error} retry={() => window.location.reload()} />;

  return (
    <Container className="py-4">
      <h2 className="text-center mb-4">Election Results</h2>

      {Object.entries(groupedResults).map(([position, candidates]) => (
        <div key={position} className="mb-5">
          <h4 className="mb-3">{position}</h4>
          <Row>
            {candidates.map((candidate) => (
              <Col md={4} key={candidate._id}>
                <Card className="mb-3">
                  <div className="card-img-container">
                    <Card.Img
                      variant="top"
                      src={candidate.image?.path || '/default-profile.jpg'}
                      className="candidate-image"
                      onError={(e) => (e.target.src = '/default-profile.jpg')}
                    />
                  </div>
                  <Card.Body>
                    <Card.Title>{candidate.name}</Card.Title>
                    <Card.Subtitle className="mb-2 text-light">
                      {candidate.department}
                    </Card.Subtitle>
                    <Card.Text>
                      Votes: <strong>{candidate.votes}</strong>
                    </Card.Text>
                  </Card.Body>
                </Card>
              </Col>
            ))}
          </Row>
        </div>
      ))}
    </Container>
  );
};

const LoadingScreen = ({ text }) => (
  <Container className="py-5 text-center">
    <Spinner animation="border" role="status" variant="info" />
    <p className="mt-3">{text}</p>
  </Container>
);

const ErrorAlert = ({ error, retry }) => (
  <Container className="py-5">
    <Alert variant="danger" className="text-center">
      <h4>Error</h4>
      <p>{error}</p>
      <button onClick={retry} className="btn btn-warning">Retry</button>
    </Alert>
  </Container>
);

export default Results;

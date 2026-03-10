// electionservice.js
import axios from 'axios';


const API_BASE_URL = 'http://localhost:5001/api/election';

const handleServiceError = (error) => {
  let errorMessage = 'An unexpected error occurred';

  if (error.response) {
    errorMessage = error.response.data?.message || `Server error: ${error.response.status}`;
  } else if (error.request) {
    errorMessage = 'Network error - please check your connection';
  } else {
    errorMessage = error.message;
  }

  console.error('API Error:', errorMessage);
  throw new Error(errorMessage);
};

export const getElections = async () => {
  try {
    const response = await axios.get(API_BASE_URL);
    return response.data;
  } catch (error) {
    return handleServiceError(error);
  }
};

export const createElection = async (electionData) => {
  try {
    const response = await axios.post(API_BASE_URL, electionData, {
      headers: {
        'Content-Type': 'application/json'
      }
    });
    return response.data;
  } catch (error) {
    return handleServiceError(error);
  }
};

export const updateElection = async (id, electionData) => {
  try {
    const response = await axios.put(`${API_BASE_URL}/${id}`, electionData, {
      headers: {
        'Content-Type': 'application/json'
      }
    });
    return response.data;
  } catch (error) {
    return handleServiceError(error);
  }
};

export const deleteElection = async (id) => {
  try {
    await axios.delete(`${API_BASE_URL}/${id}`);
    return true; // Indicate successful deletion
  } catch (error) {
    return handleServiceError(error);
  }
};

export const updateElectionStatus = async (id, status) => {
  try {
    const response = await axios.patch(
      `${API_BASE_URL}/${id}`,
      { status },
      { headers: { 'Content-Type': 'application/json' } }
    );
    return response.data;
  } catch (error) {
    return handleServiceError(error);
  }
};


export const startElectionOnChain = async (startTime, endTime, contractAddress) => {
  try {
    const response = await axios.post(`${API_BASE_URL}/start`, {
      contractAddress,
      startTime,
      endTime
    }, {
      headers: { 'Content-Type': 'application/json' }
    });
    return response.data;
  } catch (error) {
    return handleServiceError(error);
  }
};

export const endElectionOnChain = async (contractAddress) => {
  try {
    const response = await axios.post(`${API_BASE_URL}/end`, {
      contractAddress
    }, {
      headers: { 'Content-Type': 'application/json' }
    });
    return response.data;
  } catch (error) {
    return handleServiceError(error);
  }
};

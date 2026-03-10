const API_BASE_URL = 'http://localhost:5000/api';

export default class VotingService {
    // Fetch candidates based on voter's department
    static async fetchCandidatesByDepartment(department) {
      try {
        const response = await fetch(`${API_BASE_URL}/candidates/department/${department}`);
        
        if (!response.ok) {
          const errorText = await response.text();
          console.error('API error response:', errorText);
          throw new Error(`Failed to fetch candidates: ${response.statusText}`);
        }
        
        const data = await response.json();
        if (!data) {
          throw new Error('No candidates data received');
        }
        
        console.log('Raw candidates data:', data);
        return this.processCandidatesData(data);
      } catch (error) {
        console.error('Error fetching candidates:', error);
        throw error;
      }
    }
  
    // Process the candidates data and add image URLs
    static processCandidatesData(data) {
      // Initialize with empty categories to ensure structure
      const result = {
        male: {},
        female: {},
        general: {}
      };
      
      // Handle possible data structure variations
      const processCategory = (category) => {
        const processed = {};
        
        // Check if data[category] exists and handle accordingly
        if (!data[category]) {
          console.warn(`No candidates found for category: ${category}`);
          return processed;
        }
        
        // Handle if data[category] is an array instead of an object with positions
        if (Array.isArray(data[category])) {
          // If it's just an array of candidates without position grouping
          processed['Delegate'] = data[category].map(candidate => ({
            ...candidate,
            imageUrl: this.getImageUrl(candidate.image)
          }));
          return processed;
        }
        
        // Normal case: data[category] is an object with positions as keys
        for (const [position, candidates] of Object.entries(data[category])) {
          // Ensure candidates is an array
          const candidateArray = Array.isArray(candidates) ? candidates : [candidates];
          
          processed[position] = candidateArray.map(candidate => ({
            ...candidate,
            imageUrl: this.getImageUrl(candidate.image)
          }));
        }
        
        return processed;
      };
  
      // Process each category
      for (const category of ['male', 'female', 'general']) {
        result[category] = processCategory(category);
      }
      
      // Log processed results for debugging
      console.log('Processed candidate data:', {
        maleCandidates: this.countCandidates(result.male),
        femaleCandidates: this.countCandidates(result.female),
        generalCandidates: this.countCandidates(result.general),
        totalCandidates: this.countCandidates(result.male) + 
                         this.countCandidates(result.female) + 
                         this.countCandidates(result.general)
      });
      
      return result;
    }
    
    // Helper to get the proper image URL
    static getImageUrl(imagePath) {
      if (!imagePath) return '/default-profile.jpg';
      
      // Check if the image path already includes the domain
      if (imagePath.startsWith('http')) {
        return imagePath;
      }
      
      // Ensure path starts with a slash
      const normalizedPath = imagePath.startsWith('/') ? imagePath : `/${imagePath}`;
      return `http://localhost:5000${normalizedPath}`;
    }
    
    // Helper to count candidates in a category
    static countCandidates(categoryObj) {
      return Object.values(categoryObj).reduce((total, candidates) => 
        total + candidates.length, 0);
    }
  
    // Submit votes
    static async submitVotes(votes) {
      try {
        const token = localStorage.getItem('token');
        if (!token) throw new Error('No authentication token found');
    
        const response = await fetch(`${API_BASE_URL}/voters/votes`, {
          method: 'POST',
          headers: { 
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
          },
          body: JSON.stringify({ votes })
        });
    
        if (!response.ok) {
          const errorData = await response.json();
          throw new Error(errorData.msg || `Vote failed: ${response.statusText}`);
        }
    
        return await response.json();
      } catch (error) {
        console.error('Vote submission error:', error);
        throw error;
      }
    }
    
  
    // Get current voter info from the session
    static async getCurrentVoterInfo() {
      try {
        const token = localStorage.getItem('token');
        if (!token) throw new Error('No authentication token found');
    
        const response = await fetch(`${API_BASE_URL}/voters/profile`, {
          method: 'GET',
          headers: {
            'Authorization': `Bearer ${token}`,
            'Accept': 'application/json'
          }
        });
    
        if (!response.ok) {
          const errorData = await response.json();
          throw new Error(errorData.message || 'Failed to fetch voter info');
        }
    
        const result = await response.json();
        console.log('Voter info response:', result);
        
        // Return the nested user data
        return result.data?.user || result.data || result;
        
      } catch (error) {
        console.error('Voter info error:', error);
        throw error;
      }
    }
    // static async submitVotes(voteData) {
    //     try {
    //         const token = localStorage.getItem('token');
    //         if (!token) throw new Error('No authentication token found');

    //         const response = await fetch(`${API_BASE_URL}/voters/submit-vote`, {
    //             method: 'POST',
    //             headers: { 
    //                 'Content-Type': 'application/json',
    //                 'Authorization': `Bearer ${token}`
    //             },
    //             body: JSON.stringify({
    //                 txHash: voteData.txHash,
    //                 candidateIds: Object.values(voteData).map(Number)
    //             })
    //         });

    //         if (!response.ok) {
    //             const errorData = await response.json();
    //             const error = new Error(errorData.message || `Vote recording failed: ${response.statusText}`);
    //             error.isBackendError = true;
    //             throw error;
    //         }

    //         return await response.json();
    //     } catch (error) {
    //         console.error('Vote recording error:', error);
            
    //         // Enhance error information
    //         error.isBackendError = true;
    //         if (!error.message.includes('Failed to fetch')) {
    //             error.isNetworkError = false;
    //         }
            
    //         throw error;
    //     }
    // }

    // Add verification status check
    static async checkVerificationStatus() {
        try {
            const voterInfo = await this.getCurrentVoterInfo();
            return {
                backendVerified: voterInfo?.isVerified,
                walletAddress: voterInfo?.walletAddress
            };
        } catch (error) {
            console.error('Verification check error:', error);
            throw error;
        }
    }

    // Add simulate vote method
   static async simulateVote(candidateIds) {
  try {
    const token = localStorage.getItem('token');
    if (!token) throw new Error('No authentication token found');

    const response = await fetch(`${API_BASE_URL}/candidates/simulate`, {
      method: 'POST',
      headers: { 
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify({ candidateIds })
    });

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.message || `Simulated vote failed: ${response.statusText}`);
    }

    return await response.json();
  } catch (error) {
    console.error('[Simulate Vote Error]:', error);
    throw error;
  }
}

// Inside VotingService.jsx
// Inside VotingService.jsx
static async fetchResults() {
  try {
    const response = await fetch('http://localhost:5000/api/candidates/results', {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
      },
    });

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.message || 'Failed to fetch results');
    }

    const result = await response.json();

    if (!result.success || !Array.isArray(result.data)) {
      throw new Error('Malformed response from server.');
    }

    return result.data;
  } catch (error) {
    console.error('[Fetch Results Error]:', error.message || error);
    throw new Error(error.message || 'Unexpected error occurred while fetching results');
  }
}


}
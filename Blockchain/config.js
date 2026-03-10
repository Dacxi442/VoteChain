export const config = {
  RPC_URL: typeof window === 'undefined' 
    ? process.env.RPC_URL 
    : 'https://sepolia.infura.io/v3/2b51b8bb1cfb4aad9222f89653de7980',
    
  PRIVATE_KEY: typeof window === 'undefined'
    ? process.env.PRIVATE_KEY
    : '917ccfd9deb9f00a06ce3f9a1e186d6ed3064b7ac2d49152883423d8d7e732cf',
    
  CHAIN_ID: typeof window === 'undefined' && process.env.CHAIN_ID 
    ? parseInt(process.env.CHAIN_ID) 
    : 11155111,
    
  CONTRACT_ADDRESS: '0xBFcB1dF0985ca74A9672f1FfD2900Fe6C99B2b86',

};

// Only show warning in Node.js environment
if (typeof window === 'undefined' && (!config.RPC_URL || !config.PRIVATE_KEY)) {
  console.warn("⚠️ Missing critical config values from environment.");
}

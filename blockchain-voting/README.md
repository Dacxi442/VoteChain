# blockchain-voting - User Voting Application

A full-stack voting application where users can register, authenticate, and cast votes in blockchain-secured elections. Features include a responsive React frontend and Express backend integrated with MongoDB and smart contracts.

## 📋 Overview

This folder contains both the **frontend** (React + Vite) and **backend** (Express + MongoDB) for the user-facing voting application.

**Users can:**
- View public landing pages (Home, About, Solutions)
- Register and sign in
- Browse candidates by position
- Cast votes with blockchain confirmation
- View real-time election results
- Access personal voting profile

## 🛠️ Tech Stack

### Frontend
- **React** 19.0.0 - UI library
- **Vite** 6.1.0 - Build tool (fast development)
- **React Router DOM** 7.4.0 - Client-side routing
- **Bootstrap** 5.3.3 - UI framework
- **React Bootstrap** 2.10.9 - Bootstrap components for React
- **Axios** 1.8.4 - HTTP client
- **Ethers.js** 6.13.5 - Blockchain interaction
- **JWT Decode** 4.0.0 - JWT token parsing

### Backend
- **Express** 4.21.2 - Web framework
- **MongoDB & Mongoose** 8.12.1 - Database
- **JSON Web Token (JWT)** 9.0.2 - Authentication
- **bcryptjs** 3.0.2 - Password hashing
- **CORS** 2.8.5 - Cross-origin resource sharing
- **Multer** 1.4.5 - File uploads
- **Nodemailer** 6.10.0 - Email service
- **Speakeasy** 2.0.0 - 2FA (future implementation)
- **Web3** 4.16.0 - Blockchain utilities

## 📦 Installation

### Install Frontend Dependencies

```bash
cd blockchain-voting
npm install
```

### Install Backend Dependencies

```bash
cd blockchain-voting/backend
npm install
```

## 🔧 Configuration

### Create `.env` file in `blockchain-voting/` (root of frontend):

```env
VITE_API_URL=http://localhost:5000/api
VITE_CONTRACT_ADDRESS=0x...  # From Blockchain/contracts/address.js
VITE_BLOCKCHAIN_RPC=https://sepolia.infura.io/v3/YOUR_INFURA_KEY
```

### Create `.env` file in `blockchain-voting/backend/`:

```env
PORT=5000
MONGO_URI=mongodb://localhost:27017/votechain
JWT_SECRET=your_super_secret_jwt_key_here
NODE_ENV=development
SMTP_HOST=your_smtp_host
SMTP_PORT=587
SMTP_USER=your_email@gmail.com
SMTP_PASS=your_app_password
```

## 📂 Folder Structure

```
blockchain-voting/
├── src/                          # Frontend React code
│   ├── pages/
│   │   ├── website/              # Public pages
│   │   │   ├── home/
│   │   │   ├── about/
│   │   │   └── solutions/
│   │   ├── votingSystem/         # Authenticated pages
│   │   │   ├── dashboard/        # Overview and statistics
│   │   │   ├── vote/             # Voting interface
│   │   │   ├── Profile/          # User profile
│   │   │   ├── Results/          # Election results
│   │   │   ├── sign_in/          # Login page
│   │   │   └── sign_up/          # Registration page
│   ├── components/
│   │   ├── system/               # System components
│   │   │   └── navbar/           # Navigation bar
│   │   └── website/              # Public components
│   │       ├── navbar/
│   │       └── footer/
│   ├── context/
│   │   ├── AuthContext.jsx       # Authentication state
│   │   └── ProtectedRoute.jsx    # Route protection
│   ├── layout/
│   │   ├── SystemLayout.jsx      # Authenticated layout
│   │   └── WebsiteLayout.jsx     # Public layout
│   ├── routes/
│   │   └── AppRoutes.jsx         # Route definitions
│   ├── App.jsx
│   └── main.jsx
├── backend/                      # Express backend
│   ├── routes/
│   │   ├── voterRoutes.js        # User registration & auth
│   │   ├── candidateRoutes.js    # Candidate endpoints
│   │   ├── electionRoutes.js     # Election endpoints
│   │   ├── downloadRoutes.js     # Document downloads
│   │   ├── loginRoute.js         # Login endpoint
│   │   └── voter2faRoutes.js     # 2FA routes (future)
│   ├── models/
│   │   ├── Voter.js              # Voter data model
│   │   ├── Candidate.js          # Candidate data model
│   │   └── election.js           # Election data model
│   ├── middleware/
│   │   └── auth.js               # JWT authentication
│   ├── utils/
│   │   ├── mailer.js             # Email sending
│   │   └── multerConfig.js       # File upload config
│   ├── uploads/                  # User-uploaded files
│   ├── pdf/                      # Generated PDFs
│   ├── server.js                 # Express server entry
│   ├── package.json
│   ├── vite.config.js
│   └── .env (git ignored)
├── public/                       # Static files
├── index.html
├── vite.config.js               # Vite configuration
├── package.json
└── README.md
```

## 🚀 Running the Application

### Start Backend Server

```bash
cd blockchain-voting/backend
npm install          # if not already done
nodemon server.js
```

Backend will run on: `http://localhost:5000`

**API Endpoints Available:**
- `POST /api/voters/register` - User registration
- `POST /api/voters/login` - User login
- `GET /api/candidates` - Get all candidates
- `GET /api/elections` - Get election info
- `POST /api/elections/vote` - Cast vote
- `GET /api/download/certificate` - Download voting certificate

### Start Frontend Development Server

```bash
cd blockchain-voting
npm run dev
```

Frontend will run on: `http://localhost:5173`

Open browser to: `http://localhost:5173`

## 📋 Available Scripts

### Frontend Scripts

```bash
npm run dev        # Start development server
npm run build      # Build for production
npm run preview    # Preview production build
npm run lint       # Run ESLint
```

### Backend Scripts

```bash
nodemon server.js  # Start with auto-reload (development)
npm run test       # Run tests (if configured)
```

## 🔐 Authentication Flow

1. User registers with email and wallet address
2. Password is hashed with bcryptjs
3. User logs in with credentials
4. Backend generates JWT token
5. Frontend stores JWT in localStorage
6. JWT sent with each API request (Authorization header)
7. Backend verifies JWT validity
8. Protected routes check JWT before access

## 🗳️ Voting Flow

1. User selects position from available elections
2. Browsing candidates for that position
3. User selects candidate and casts vote
4. Frontend calls backend API
5. Backend validates vote eligibility
6. Smart contract records vote on blockchain
7. If blockchain confirms, vote stored in MongoDB
8. User sees confirmation and updated results

## 📊 Database Models

### Voter Model
```
{
  name: string,
  registrationNumber: string (unique),
  email: string (unique),
  contact: string (unique),
  walletAddress: string (unique),
  password: string (hashed),
  department: string,
  isVerified: boolean,
  profileImage: { filename, path, originalName, size },
  address: string,
  votingStatus: string ("Voted" or "Not Voted"),
  createdAt: date,
  timestamps: date
}
```

### Candidate Model
```
{
  name: string,
  position: string,
  registrationNumber: string (unique),
  department: string,
  image: { filename, path, originalName, size },
  votes: number,
  isVerified: boolean,
  blockchainId: number (unique)
}
```

### Election Model
```
{
  name: string,
  description: string,
  startDate: date,
  endDate: date,
  candidates: [ObjectId],
  contractAddress: string,
  status: string ("active" or "ended"),
  results: object
}
```

## 🌐 API Endpoints

### User Authentication
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/voters/register` | Register new voter |
| POST | `/api/voters/login` | User login |
| GET | `/api/voters/profile` | Get user profile |
| PUT | `/api/voters/profile` | Update profile |

### Candidates
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/candidates` | Get all candidates |
| GET | `/api/candidates/:id` | Get candidate details |
| GET | `/api/candidates/position/:position` | Get candidates by position |

### Elections
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/elections` | Get election info |
| GET | `/api/elections/status` | Get current election status |
| POST | `/api/elections/vote` | Cast vote |
| GET | `/api/elections/results` | Get results |

### Downloads
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/download/certificate` | Download voting certificate |
| GET | `/api/download/results` | Download election results |

## 🔗 Blockchain Integration

**Smart Contract Interaction:**
- Votes are first recorded on smart contract (Sepolia network)
- Contract confirms vote with transaction receipt
- Backend receives confirmation and stores in MongoDB
- Frontend displays blockchain transaction link

**Configuration:**
- Update `VITE_CONTRACT_ADDRESS` with deployed contract address
- Update `VITE_BLOCKCHAIN_RPC` with your Infura/Alchemy key

## 🎨 Frontend Features

### Public Pages
- **Home**: Introduction and CTA
- **About**: System information
- **Solutions**: Features and benefits

### Authentication
- User registration with email verification
- Secure login with JWT
- Session persistence

### Voting System
- Real-time candidate list
- Position-based voting
- Blockchain confirmation
- Vote history tracking

### User Dashboard
- Election information
- Voting status
- Personal results
- Profile management

## 🧪 Testing Accounts

To test the application, you can:

1. Register a new account with any email
2. Enter a valid Ethereum address (or generate one)
3. Wait for admin verification (or manually verify in MongoDB)
4. Access voting interface

## 🚨 Common Issues & Solutions

### MongoDB Connection Error
```
Error: connect ECONNREFUSED 127.0.0.1:27017
```
**Solution**: Start MongoDB service or update MONGO_URI in .env

### CORS Error
```
Access to XMLHttpRequest blocked by CORS policy
```
**Solution**: Ensure backend CORS includes `http://localhost:5173`

### JWT Token Expired
```
Invalid token or token expired
```
**Solution**: User needs to log in again to get fresh token

### Smart Contract Address Invalid
```
Contract not found at address
```
**Solution**: Deploy Blockchain folder first and update VITE_CONTRACT_ADDRESS

### File Upload Issues
```
File upload directory not found
```
**Solution**: Create `backend/uploads/` and `backend/pdf/` directories manually

## 📱 Responsive Design

The application is mobile-responsive with Bootstrap:
- Desktop (1200px+)
- Tablet (768px - 1199px)
- Mobile (< 768px)

## 🔒 Security Best Practices

- ✅ Passwords hashed with bcryptjs
- ✅ JWT tokens for stateless authentication
- ✅ HTTPS recommended for production
- ✅ Environment variables for sensitive data
- ✅ Input validation on both frontend and backend
- ✅ CORS protection
- ✅ Rate limiting recommended for production

## 📈 Performance

- Vite provides instant HMR (Hot Module Reload) in development
- Production build optimizes code splitting
- Database queries are indexed
- API responses cached where appropriate

## 🚀 Deployment

### Production Build

```bash
cd blockchain-voting
npm run build
```

This creates optimized build in `dist/` folder.

### Deploy Frontend
- Upload `dist/` folder to hosting (Vercel, Netlify, GitHub Pages)
- Update `VITE_API_URL` to production backend

### Deploy Backend
- Set `NODE_ENV=production`
- Use production MongoDB Atlas connection
- Deploy to hosting (Heroku, AWS, DigitalOcean)

## 📚 Dependencies

See `requirements.txt` and `package.json` files for full dependency lists.

## 🤝 Contributing

1. Create a feature branch
2. Make changes
3. Test thoroughly
4. Submit pull request

## 📞 Support

For issues, please check the main README.md or create issues in the repository.

---

**Last Updated**: March 2026

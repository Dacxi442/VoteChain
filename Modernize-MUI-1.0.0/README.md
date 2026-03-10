# Modernize-MUI - Admin Dashboard

A comprehensive admin dashboard for managing elections, voters, and candidates. Built with React, Material-UI (MUI), and directly integrated with blockchain smart contracts for verification and management operations.

## 📋 Overview

This is the **administration panel** for the VoteChain voting system. Admins can:
- Create and manage elections
- Register and verify candidates
- Register and verify voters
- Monitor election statistics
- View real-time results
- Manage positions and departments
- Download reports

## 🛠️ Tech Stack

### Frontend
- **React** 18.2.0 - UI library
- **Vite** 4.4.5 - Build tool
- **Material-UI (MUI)** 5.13.4 - Enterprise design system
- **React Router** 6.16.0 - Client routing
- **Recharts** 2.15.2 - Data visualization charts
- **React ApexCharts** 1.4.1 - Additional charting
- **React Redux** 9.2.0 - State management
- **Axios** 1.8.4 - HTTP client
- **Ethers.js** 6.13.5 - Blockchain integration
- **@tabler/icons-react** 2.35.0 - Icon library

### Backend
- **Express** 5.1.0 - Web framework
- **MongoDB & Mongoose** 8.13.1 - Database
- **JSON Web Token (JWT)** 9.0.2 - Authentication
- **bcryptjs** 3.0.2 - Password hashing
- **CORS** 2.8.5 - Cross-origin requests
- **Multer** 1.4.5 - File uploads
- **Dotenv** 16.4.7 - Environment configuration
- **Cookie Parser** 1.4.7 - Cookie handling
- **Nodemon** 3.1.14 - Development auto-reload

## 📦 Installation

### Install Frontend Dependencies

```bash
cd Modernize-MUI-1.0.0
npm install
```

### Install Backend Dependencies

```bash
cd Modernize-MUI-1.0.0/backend
npm install
```

## 🔧 Configuration

### Create `.env` file in `Modernize-MUI-1.0.0/`:

```env
VITE_API_URL=http://localhost:5001/api
VITE_CONTRACT_ADDRESS=0x...  # From Blockchain/contracts/address.js
VITE_BLOCKCHAIN_RPC=https://sepolia.infura.io/v3/YOUR_INFURA_KEY
```

### Create `.env` file in `Modernize-MUI-1.0.0/backend/`:

```env
PORT=5001
MONGO_URI=mongodb://localhost:27017/votechain-admin
JWT_SECRET=your_admin_jwt_secret_key_here
NODE_ENV=development
BLOCKCHAIN_RPC_URL=https://sepolia.infura.io/v3/YOUR_INFURA_KEY
PRIVATE_KEY=your_admin_wallet_private_key
```

## 📂 Folder Structure

```
Modernize-MUI-1.0.0/
├── src/
│   ├── views/
│   │   ├── dashboard/
│   │   │   ├── Dashboard.js     # Main dashboard overview
│   │   │   └── components/
│   │   │       └── StatisticalOverview.js
│   │   ├── voters/
│   │   │   ├── VoterManagement.js   # Voter CRUD
│   │   │   └── components/
│   │   │       └── voterStatusControl.js
│   │   ├── candidates/
│   │   │   ├── CandidateManagement.js# Candidate management
│   │   │   └── components/
│   │   │       ├── CandidateService.js
│   │   │       ├── CandidateStatusControl.js
│   │   │       └── DragandDrop.js
│   │   ├── elections/
│   │   │   ├── Election.js      # Election management
│   │   │   └── component/
│   │   │       ├── electionService.js
│   │   │       └── ElectionStatusControls.js
│   │   ├── registration/
│   │   │   └── VoterRegistration.js # Bulk voter registration
│   │   └── authentication/
│   │       ├── Login.js
│   │       ├── Register.js
│   │       └── Error.js
│   ├── components/
│   │   ├── shared/
│   │   │   ├── BlankCard.js
│   │   │   └── DashboardCard.js
│   │   ├── forms/
│   │   │   └── theme-elements/
│   │   │       └── CustomTextField.js
│   │   └── container/
│   │       └── PageContainer.js
│   ├── layouts/
│   │   ├── full/
│   │   │   ├── FullLayout.js
│   │   │   ├── header/
│   │   │   │   ├── Header.js
│   │   │   │   ├── Profile.js
│   │   │   │   └── data.js
│   │   │   ├── sidebar/
│   │   │   │   ├── Sidebar.js
│   │   │   │   ├── MenuItems.js
│   │   │   │   ├── SidebarItems.js
│   │   │   │   └── NavGroup/
│   │   │   └── shared/
│   │   │       ├── loadable/
│   │   │       └── logo/
│   │   └── blank/
│   │       └── BlankLayout.js
│   ├── routes/
│   │   └── Router.js           # Route definitions
│   ├── theme/
│   │   ├── DefaultColors.js
│   │   ├── Shadows.js
│   │   └── Typography.js
│   ├── assets/
│   │   └── images/
│   ├── App.jsx
│   └── main.jsx
├── backend/
│   ├── api/
│   │   ├── AdminRoutes.js       # Admin account management
│   │   ├── VoterREGRoutes.js    # Voter registration APIs
│   │   ├── VoterRoutes.js       # Voter management APIs
│   │   ├── CandidateRoutes.js   # Candidate management APIs
│   │   └── ElectionRoutes.js    # Election management APIs
│   ├── middleware/
│   │   └── authmiddleware.js    # Admin authentication
│   ├── models/
│   │   ├── AdminModel.js        # Admin user model
│   │   ├── VoterModels.js       # Voter model
│   │   ├── CandidateModel.js    # Candidate model
│   │   ├── ElectionModel.js     # Election model
│   │   └── voterREGmodel.js     # Voter registration model
│   ├── utils/
│   │   ├── multerConfig.js      # File upload configuration
│   │   └── fileUpload.js        # File upload utilities
│   ├── uploads/                 # Uploaded files
│   ├── server.js                # Express server
│   ├── package.json
│   └── .env (git ignored)
├── public/                      # Static assets
├── vite.config.js
├── package.json
└── README.md
```

## 🚀 Running the Application

### Start Backend Server

```bash
cd Modernize-MUI-1.0.0/backend
npm install          # if not already done
nodemon server.js
```

Backend will run on: `http://localhost:5001`

**Admin API Endpoints:**
- `POST /api/admin/login` - Admin login
- `GET /api/voters` - List all voters
- `POST /api/voters` - Create voter
- `PUT /api/voters/:id` - Update voter
- `POST /api/voters/:id/verify` - Verify voter
- `GET /api/candidates` - List candidates
- `POST /api/candidates` - Create candidate
- `POST /api/candidates/:id/verify` - Verify candidate
- `GET /api/elections` - List elections
- `POST /api/elections` - Create election
- `PUT /api/elections/:id` - Update election

### Start Frontend Development Server

```bash
cd Modernize-MUI-1.0.0
npm run dev
```

Frontend will run on: `http://localhost:5174`

Open browser to: `http://localhost:5174`

## 📋 Available Scripts

### Frontend Scripts

```bash
npm run dev        # Start development server with HMR
npm run build      # Build optimized production bundle
npm run preview    # Preview production build locally
npm run lint       # Run ESLint checks
```

### Backend Scripts

```bash
nodemon server.js  # Start with auto-reload (development)
npm run test       # Run tests (if configured)
```

## 📊 Dashboard Features

### Dashboard Overview
- **Statistics Cards**: Total voters, candidates, elections
- **Charts**: Vote distribution, election timeline
- **Activity Log**: Recent system activities
- **Quick Actions**: Create election, verify candidates

### Voter Management
- View all registered voters
- Filter by status (verified/unverified)
- Approve/reject voter verification
- Edit voter information
- Download voter list

### Candidate Management
- Register new candidates
- Drag-and-drop interface for ordering
- Image uploads for candidate photos
- Verify candidates (syncs to blockchain)
- Assign positions and departments
- View candidate vote counts

### Election Management
- Create new elections
- Set start and end times
- Assign candidates to elections
- Monitor election status
- View live results
- Archive completed elections

### Voter Registration
- Bulk import voters
- Mass registration interface
- Department & position assignment
- Verification workflow
- Email notifications (optional)

## 🔐 Admin Authentication

1. Admin logs in with credentials
2. Backend verifies credentials against AdminModel
3. JWT token issued
4. Token stored in localStorage
5. All admin API requests include JWT
6. Protected routes check token validity

## 🔗 Blockchain Integration

**Candidate Verification Flow:**
1. Admin fills candidate details in form
2. Admin clicks "Verify Candidate"
3. System sends candidate data to smart contract
4. Smart contract registers candidate
5. Smart contract returns transaction receipt
6. Backend confirms and updates MongoDB
7. Admin sees success confirmation

**Key Features:**
- Direct smart contract interaction from admin panel
- Real-time verification status
- Transaction hash tracking
- Error handling and rollback

## 🎨 Material-UI Design

The dashboard uses Material-UI v5 with:
- Custom theme colors
- Responsive grid system
- MUI components (Table, Dialog, Form, etc.)
- Icons from @tabler/icons-react
- Cards and panels for information display

## 📈 Data Visualization

### Charts & Graphs
- **Recharts** for vote distribution
- **ApexCharts** for time-series data
- Real-time updates
- Exportable charts

### Statistics
- Total voters registered
- Candidates verified
- Votes cast
- Election participation rate

## 📊 Database Models

### Admin Model
```
{
  adminId: string (unique),
  email: string (unique),
  password: string (hashed),
  role: string ("admin" or "superadmin"),
  department: string,
  permissions: [string],
  createdAt: date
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
  status: string ("draft", "active", "closed"),
  totalVotes: number,
  results: object,
  createdBy: ObjectId (admin),
  createdAt: date
}
```

## 🌐 API Endpoints

### Admin Authentication
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/admin/login` | Admin login |
| POST | `/api/admin/logout` | Admin logout |
| GET | `/api/admin/profile` | Get admin profile |

### Voter Management
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/voters` | Get all voters |
| POST | `/api/voters` | Create voter |
| PUT | `/api/voters/:id` | Update voter |
| DELETE | `/api/voters/:id` | Delete voter |
| POST | `/api/voters/:id/verify` | Verify voter |

### Candidate Management
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/candidates` | Get all candidates |
| POST | `/api/candidates` | Create candidate |
| PUT | `/api/candidates/:id` | Update candidate |
| DELETE | `/api/candidates/:id` | Delete candidate |
| POST | `/api/candidates/:id/verify` | Verify candidate |
| POST | `/api/candidates/bulk-upload` | Bulk upload |

### Election Management
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/elections` | Get all elections |
| POST | `/api/elections` | Create election |
| PUT | `/api/elections/:id` | Update election |
| PUT | `/api/elections/:id/start` | Start election |
| PUT | `/api/elections/:id/end` | End election |
| GET | `/api/elections/:id/results` | Get results |

## 🔒 Security Features

- ✅ JWT-based admin authentication
- ✅ Password hashing with bcryptjs
- ✅ Role-based access control
- ✅ Protected admin routes
- ✅ CORS protection
- ✅ Input validation
- ✅ Secure blockchain interactions
- ✅ Audit logs for admin actions

## 📱 Responsive Design

Material-UI provides responsive breakpoints:
- **xs**: 0px (mobile)
- **sm**: 600px (tablet)
- **md**: 960px (small desktop)
- **lg**: 1280px (desktop)
- **xl**: 1920px (large desktop)

## 🚀 Deployment

### Production Build

```bash
cd Modernize-MUI-1.0.0
npm run build
```

Creates optimized build in `dist/` folder.

### Deploy Frontend
- Upload `dist/` to Vercel, Netlify, or similar
- Update `VITE_API_URL` to production backend

### Deploy Backend
- Set `NODE_ENV=production`
- Use production MongoDB Atlas
- Deploy to Heroku, AWS, DigitalOcean, or similar

## 📚 Dependencies

See `requirements.txt` and `package.json` for full lists.

## 🚨 Common Issues

### MongoDB Connection Error
**Solution**: Ensure MongoDB is running and MONGO_URI is correct

### CORS Error
**Solution**: Check backend CORS config includes `http://localhost:5174`

### File Upload Not Working
**Solution**: Create `backend/uploads/` directory manually

### Smart Contract Integration Issues
**Solution**: Verify VITE_CONTRACT_ADDRESS and VITE_BLOCKCHAIN_RPC are correct

## 🤝 Contributing

1. Create feature branch
2. Make changes
3. Test thoroughly
4. Submit pull request

## 📞 Support

For issues or questions, refer to the main README.md or create issues in the repository.

---

**Last Updated**: March 2026

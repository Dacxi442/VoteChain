// eslint-disable-next-line no-unused-vars
import React, { lazy } from 'react';
import { Navigate } from 'react-router-dom';

import Loadable from '../layouts/full/shared/loadable/Loadable';
// eslint-disable-next-line no-unused-vars
import { element, exact } from 'prop-types';

/* ***Layouts**** */
const FullLayout = Loadable(lazy(() => import('../layouts/full/FullLayout')));
const BlankLayout = Loadable(lazy(() => import('../layouts/blank/BlankLayout')));

/* ****Pages***** */
const Dashboard = Loadable(lazy(() => import('../views/dashboard/Dashboard')));
const VoterManagement = Loadable(lazy(() => import('../views/voters/VoterManagement')));
const VoterRegistration = Loadable(lazy(() => import('../views/registration/VoterRegistration')))
const Election = Loadable(lazy(() => import('../views/elections/Election')));
const CandidateManagement = Loadable(lazy(() => import('../views/candidates/CandidateManagement')));
const Error = Loadable(lazy(() => import('../views/authentication/Error')));
const Register = Loadable(lazy(() => import('../views/authentication/Register')));
const Login = Loadable(lazy(() => import('../views/authentication/Login')));

const Router = [
  {
    path: '/',
    element: <BlankLayout/>,
    children:[
        { path: '/', element: <Navigate to="/login" /> },
        {path: '/login', exact: true, element:<Login/>},
        { path: '/register', element: <Register /> },


      ],


    },

    {
    path: '/',
    element: <FullLayout />,
    children: [
      { path: '/dashboard', exact: true, element: <Dashboard /> },
      {path: '/VoterRegistration', exact: true, element: <VoterRegistration />},
      { path: '/VoterManagement', exact: true, element: <VoterManagement /> },
      { path: '/elections', exact: true, element: <Election /> },
      { path: '/candidates', exact: true, element: <CandidateManagement /> },
      { path: '*', element: <Navigate to="/auth/404" /> },
    ],
  },
  {
    path: '/auth',
    element: <BlankLayout />,
    children: [
      { path: '404', element: <Error /> },
      // { path: '/auth/register', element: <Register /> },
      // { path: '/auth/login', element: <Login /> },
      { path: '*', element: <Navigate to="/auth/404" /> },
    ],
  },
];

export default Router;

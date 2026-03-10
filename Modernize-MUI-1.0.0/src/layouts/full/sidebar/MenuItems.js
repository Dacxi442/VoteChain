import {
  // eslint-disable-next-line no-unused-vars
  IconAperture, IconCopy, IconLayoutDashboard, IconLogin, IconMoodHappy, IconTypography, IconUserPlus
} from '@tabler/icons-react';

import { uniqueId } from 'lodash';

const Menuitems = [
  {
    navlabel: true,
    subheader: 'Home',
  },

  {
    id: uniqueId(),
    title: 'Dashboard',
    icon: IconLayoutDashboard,
    href: '/dashboard',
  },

  {
    id: uniqueId(),
    title: 'Voter Management',
    icon: IconTypography,
    href: '/VoterManagement',
  },
  {
    id: uniqueId(),
    title: 'Candidates Management',
    icon: IconCopy,
    href: '/candidates',
  },
  {
    id: uniqueId(),
    title: 'Voter Registration',
    icon: IconTypography,
    href: '/VoterRegistration'
  },
  {
    id: uniqueId(),
    title: 'Elections Management',
    icon: IconCopy,
    href: '/elections',
  },
  {
      id: uniqueId(),
      title: 'Logout',
      icon: IconLogin,
      href: '/login',
  }








  // {
  //   navlabel: true,
  //   subheader: 'Auth',
  // },
  // {
  //   id: uniqueId(),
  //   title: 'Login',
  //   icon: IconLogin,
  //   href: '/auth/login',
  // },
  // {
  //   id: uniqueId(),
  //   title: 'Register',
  //   icon: IconUserPlus,
  //   href: '/auth/register',
  // },

];

export default Menuitems;

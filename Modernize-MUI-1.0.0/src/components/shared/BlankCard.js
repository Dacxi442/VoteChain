import { Card } from '@mui/material';
// eslint-disable-next-line no-unused-vars
import React from 'react';
import PropTypes from 'prop-types';

// eslint-disable-next-line react/prop-types
const BlankCard = ({ children, className }) => {
  return (
    <Card
      sx={{ p: 0, position: 'relative' }}
      className={className}
      elevation={9}
      variant={undefined}
    >
      {children}
    </Card>
  );
};

BlankCard.propTypes = {
  children: PropTypes.node,
};

export default BlankCard;

// ---------------------------
// DragAndDropUpload.js (UI Component)
// ---------------------------
// eslint-disable-next-line no-unused-vars
import React, { useRef } from 'react';
import { Box, Typography } from '@mui/material';

/**
 * DragAndDropUpload component for handling image uploads
 * @param {string} imagePreview - URL of the preview image
 * @param {function} onFileSelect - Callback when file is selected
 */
// eslint-disable-next-line react/prop-types
export const DragAndDropUpload = ({ imagePreview, onFileSelect }) => {
  const fileInputRef = useRef();

  const handleDrop = (e) => {
    e.preventDefault();
    const file = e.dataTransfer.files[0];
    if (file?.type.startsWith('image/')) {
      onFileSelect(file);
    }
  };

  const handleDragOver = (e) => {
    e.preventDefault();
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file?.type.startsWith('image/')) {
      onFileSelect(file);
    }
  };

  return (
    <Box
      onDrop={handleDrop}
      onDragOver={handleDragOver}
      sx={{ 
        border: '2px dashed #ccc',
        borderRadius: 2,
        p: 2,
        textAlign: 'center',
        cursor: 'pointer',
        minHeight: 150,
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        alignItems: 'center'
      }}
      onClick={() => fileInputRef.current.click()}
    >
      {imagePreview ? (
        <img 
          src={imagePreview} 
          alt="Preview" 
          style={{ 
            maxWidth: '100%', 
            maxHeight: 150, 
            objectFit: 'contain',
            borderRadius: 4
          }} 
        />
      ) : (
        <>
          <Typography variant="body2" color="text.secondary" gutterBottom>
            Drag and drop an image here
          </Typography>
          <Typography variant="caption" color="text.secondary">
            or click to browse files
          </Typography>
        </>
      )}
      <input
        type="file"
        accept="image/*"
        ref={fileInputRef}
        style={{ display: 'none' }}
        onChange={handleFileChange}
      />
    </Box>
    
  );
  
};
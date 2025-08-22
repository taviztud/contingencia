import React from "react";
import { Box, Typography, Button, Chip } from "@mui/material";
import { formatFileSize } from "../utils/imageCompression";

export const FileList = ({ items = [], onRemove }) => {
  if (!items || items.length === 0) {
    return null;
  }

  return (
    <Box sx={{ mt: 2 }}>
      {items.map((item, index) => (
        <Box 
          key={index} 
          sx={{ 
            display: 'flex', 
            alignItems: 'center', 
            justifyContent: 'space-between',
            mb: 1,
            p: 1,
            border: 1,
            borderColor: 'divider',
            borderRadius: 1,
            bgcolor: 'background.paper'
          }}
        >
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flex: 1 }}>
            <Typography 
              variant="body2" 
              sx={{ fontWeight: 500 }}
              noWrap
            >
              {item.originalName || item.name}
            </Typography>
            
            <Chip 
              label={formatFileSize(item.size)} 
              size="small" 
              variant="outlined"
              color="primary"
            />
            
            {item.compressed && (
              <Chip 
                label="Comprimida" 
                size="small" 
                color="success"
                variant="filled"
              />
            )}
            
            {item.gpsData && (
              <Chip 
                label="GPS" 
                size="small" 
                color="info"
                variant="filled"
              />
            )}
          </Box>
          
          {onRemove && (
            <Button 
              size="small" 
              color="error"
              variant="outlined"
              onClick={() => onRemove(index)}
              sx={{ ml: 1 }}
            >
              Eliminar
            </Button>
          )}
        </Box>
      ))}
    </Box>
  );
};
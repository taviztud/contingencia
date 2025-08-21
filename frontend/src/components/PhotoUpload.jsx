import React from "react";
import { Button, Typography, Box } from "@mui/material";
import { FileList } from "./FileList";

export const PhotoUpload = ({ 
  title, 
  required = false, 
  files, 
  onUpload, 
  onRemove,
  multiple = true 
}) => (
  <Box sx={{ mt: 2 }}>
    <Typography sx={{ fontWeight: 600, mb: 1 }}>
      {title} {required && "(obligatoria)"}
    </Typography>
    <Button variant="outlined" component="label">
      {title}
      <input 
        hidden 
        type="file" 
        accept="image/*" 
        multiple={multiple}
        onChange={onUpload} 
      />
    </Button>
    <FileList items={files} onRemove={onRemove} />
  </Box>
);
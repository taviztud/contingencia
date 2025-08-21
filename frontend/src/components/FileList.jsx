import React from "react";
import {
  List,
  ListItem,
  ListItemText,
  IconButton,
  Typography
} from "@mui/material";
import DeleteIcon from "@mui/icons-material/Delete";

export const FileList = ({ items, onRemove }) => (
  <List sx={{ mt: 1 }}>
    {items.map((file, index) => (
      <ListItem
        key={`${file.name}-${index}`}
        secondaryAction={
          <IconButton edge="end" aria-label="delete" onClick={() => onRemove(index)}>
            <DeleteIcon />
          </IconButton>
        }
      >
        <ListItemText primary={file.name} sx={{ fontSize: "0.90rem" }} />
      </ListItem>
    ))}
    {items.length === 0 && (
      <Typography variant="caption" sx={{ fontSize: "0.80rem" }} color="text.secondary">
        Aún no se han agregado archivos.
      </Typography>
    )}
  </List>
);
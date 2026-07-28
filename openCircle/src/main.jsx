import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App.jsx'
import { AuthProvider } from './context/AuthContext'
import { PostProvider } from "./context/PostContext";
import CommentProvider from './context/commentContext/index.jsx';
import "bootstrap/dist/css/bootstrap.min.css";
import "./index.css";

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <AuthProvider>
      <CommentProvider>
        <PostProvider>
          <App />
        </PostProvider>
      </CommentProvider>
    </AuthProvider>
  </StrictMode>,
)

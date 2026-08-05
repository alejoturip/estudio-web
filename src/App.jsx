// src/App.jsx
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Login from './pages/Login';
import Products from './pages/Products'; // <--- Añade esta importación

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Login />} />
        <Route path="/productos" element={<Products />} /> 
      </Routes>
    </BrowserRouter>
  );
}

export default App;
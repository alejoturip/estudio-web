// src/pages/Products.jsx
import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

const Products = () => {
  const [products, setProducts] = useState([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  
  const [formData, setFormData] = useState({
    nombre: '', codigo: '', descripcion: '', categoria: '', precio: '', stock: ''
  });

  const navigate = useNavigate();

  const fetchProducts = async () => {
    try {
      const response = await fetch('http://localhost:3000/api/products');
      const data = await response.json();
      setProducts(data);
    } catch (error) {
      console.error("Error al cargar productos:", error);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const openCreateModal = () => {
    setEditingId(null);
    setFormData({ nombre: '', codigo: '', descripcion: '', categoria: '', precio: '', stock: '' });
    setIsModalOpen(true);
  };

  const openEditModal = (product) => {
    setEditingId(product.id);
    setFormData({
      nombre: product.nombre,
      codigo: product.codigo,
      descripcion: product.descripcion,
      categoria: product.categoria,
      precio: product.precio,
      stock: product.stock
    });
    setIsModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    const url = editingId 
      ? `http://localhost:3000/api/products/${editingId}`
      : 'http://localhost:3000/api/products';
      
    const method = editingId ? 'PUT' : 'POST';

    try {
      const response = await fetch(url, {
        method: method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...formData,
          precio: parseFloat(formData.precio),
          stock: parseInt(formData.stock)
        })
      });

      if (response.ok) {
        setIsModalOpen(false);
        fetchProducts(); 
      }
    } catch (error) {
      console.error("Error al guardar producto:", error);
    }
  };

  const handleDelete = async (id) => {
    const confirmDelete = window.confirm("¿Estás seguro de que deseas eliminar este producto?");
    
    if (confirmDelete) {
      try {
        const response = await fetch(`http://localhost:3000/api/products/${id}`, {
          method: 'DELETE',
        });

        if (response.ok) {
          fetchProducts(); 
        }
      } catch (error) {
        console.error("Error al eliminar producto:", error);
      }
    }
  };

  const handleLogout = () => {
    // Redirige al usuario de vuelta a la pantalla de Login
    navigate('/'); 
  };

  return (
    <div className="min-h-screen bg-gray-50 p-8 relative">
      <div className="max-w-6xl mx-auto bg-white rounded-xl shadow-md overflow-hidden">
        
        <div className="p-6 bg-blue-600 text-white flex justify-between items-center">
          <h1 className="text-2xl font-bold">Inventario de Productos TuTi</h1>
          
          <div className="flex gap-4">
            <button 
              onClick={openCreateModal}
              className="bg-white text-blue-600 px-4 py-2 rounded-lg font-semibold hover:bg-blue-50 transition-colors shadow-sm"
            >
              + Nuevo Producto
            </button>
            <button 
              onClick={handleLogout}
              className="bg-red-500 text-white border-2 border-red-500 px-4 py-2 rounded-lg font-semibold hover:bg-red-600 hover:border-red-600 transition-colors shadow-sm"
            >
              Cerrar Sesión
            </button>
          </div>
        </div>
        
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-gray-100 text-gray-700 border-b-2 border-gray-200">
                <th className="p-4 font-bold">Código</th>
                <th className="p-4 font-bold">Nombre</th>
                <th className="p-4 font-bold">Categoría</th>
                <th className="p-4 font-bold">Precio</th>
                <th className="p-4 font-bold">Stock</th>
                <th className="p-4 font-bold text-center">Acciones</th>
              </tr>
            </thead>
            <tbody>
              {products.map((product) => (
                <tr key={product.id} className="hover:bg-gray-50 border-b last:border-0 transition-colors">
                  <td className="p-4 text-gray-500 font-mono text-sm">{product.codigo}</td>
                  <td className="p-4 font-semibold text-gray-800">{product.nombre}</td>
                  <td className="p-4 text-gray-600">{product.categoria}</td>
                  <td className="p-4 font-bold text-emerald-600">${Number(product.precio).toFixed(2)}</td>
                  <td className="p-4">
                    <span className={`px-3 py-1 rounded-full text-xs font-bold ${
                      product.stock > 10 ? 'bg-emerald-100 text-emerald-700' : 'bg-red-100 text-red-700'
                    }`}>
                      {product.stock} un.
                    </span>
                  </td>
                  <td className="p-4 flex justify-center gap-2">
                    <button 
                      onClick={() => openEditModal(product)}
                      className="text-blue-500 hover:text-blue-700 font-semibold px-2"
                    >
                      Editar
                    </button>
                    <button 
                      onClick={() => handleDelete(product.id)}
                      className="text-red-500 hover:text-red-700 font-semibold px-2"
                    >
                      Eliminar
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          
          {products.length === 0 && (
            <div className="p-10 text-center text-gray-500 font-medium">
              Cargando productos... o el inventario está vacío.
            </div>
          )}
        </div>
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-md p-6">
            <h2 className="text-2xl font-bold mb-4 text-gray-800">
              {editingId ? 'Editar Producto' : 'Agregar Producto'}
            </h2>
            
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-1">Código</label>
                  <input required name="codigo" value={formData.codigo} onChange={handleChange} disabled={!!editingId} className="w-full border p-2 rounded focus:ring-2 focus:ring-blue-500 outline-none disabled:bg-gray-100" />
                </div>
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-1">Categoría</label>
                  <input required name="categoria" value={formData.categoria} onChange={handleChange} disabled={!!editingId} className="w-full border p-2 rounded focus:ring-2 focus:ring-blue-500 outline-none disabled:bg-gray-100" />
                </div>
              </div>

              <div>
                <label className="block text-sm font-bold text-gray-700 mb-1">Nombre</label>
                <input required name="nombre" value={formData.nombre} onChange={handleChange} className="w-full border p-2 rounded focus:ring-2 focus:ring-blue-500 outline-none" />
              </div>
              
              <div>
                <label className="block text-sm font-bold text-gray-700 mb-1">Descripción</label>
                <textarea required name="descripcion" value={formData.descripcion} onChange={handleChange} disabled={!!editingId} className="w-full border p-2 rounded focus:ring-2 focus:ring-blue-500 outline-none disabled:bg-gray-100" rows="2" />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-1">Precio ($)</label>
                  <input required type="number" step="0.01" name="precio" value={formData.precio} onChange={handleChange} className="w-full border p-2 rounded focus:ring-2 focus:ring-blue-500 outline-none" />
                </div>
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-1">Stock</label>
                  <input required type="number" name="stock" value={formData.stock} onChange={handleChange} className="w-full border p-2 rounded focus:ring-2 focus:ring-blue-500 outline-none" />
                </div>
              </div>

              <div className="flex justify-end gap-3 mt-6">
                <button type="button" onClick={() => setIsModalOpen(false)} className="px-4 py-2 font-bold text-gray-600 bg-gray-200 rounded hover:bg-gray-300">
                  Cancelar
                </button>
                <button type="submit" className="px-4 py-2 font-bold text-white bg-blue-600 rounded hover:bg-blue-700">
                  {editingId ? 'Actualizar' : 'Guardar'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Products;
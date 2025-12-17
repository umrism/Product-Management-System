import React, { useState, useEffect,useRef } from 'react';
import api from '../services/api'; 
// Note: We no longer need setToken/clearToken/isTokenExpired here, as App.tsx handles global auth

// TypeScript interfaces
interface Product {
    id: number;
    name: string;
    price: number;
}

interface NewProduct {
    name: string;
    price: number;
}

const DashboardPage: React.FC = () => {
    const fileInputRef = useRef<HTMLInputElement>(null);
    // ⭐ LOCAL STATE for Dashboard operations
    const [products, setProducts] = useState<Product[]>([]);
    const [newProduct, setNewProduct] = useState<NewProduct>({ name: '', price: 0 });
    const [isLoading, setIsLoading] = useState(false); // Tracks page-level loading (fetching, creating, uploading)
    // We keep statusMessage for internal tracking, but won't display it persistently.
    const [statusMessage, setStatusMessage] = useState('Ready to manage products.'); 
    const [selectedFile, setSelectedFile] = useState<File | null>(null);

    // ⭐ ADDED: State for the temporary popup notification
    const [notification, setNotification] = useState<{ message: string; isError: boolean } | null>(null);

    // ⭐ ADDED: Function to show notification and hide after 5 seconds
    const showNotification = (message: string, isError: boolean = false) => {
        setNotification({ message, isError });
        setTimeout(() => {
            setNotification(null);
        }, 5000); // 5000 milliseconds = 5 seconds
    };

    // --- Data Fetch Handler (No major change needed here, still uses setStatusMessage internally) ---
    const fetchProducts = async () => {
        setIsLoading(true);
        setStatusMessage('Fetching products...');
        try {
            const response = await api.get('/products');
            setProducts(response.data);
            setStatusMessage(`Products fetched successfully. Count: ${response.data.length}`);
        } catch (error: any) {
            const status = error.response?.status;
            if (status === 403) {
                setStatusMessage('Access Denied (403). Role restriction prevents access to products.');
            } else if (status === 401) {
                setStatusMessage('Unauthorized (401). Token invalid/expired. Automatic renewal attempted.');
            } else {
                setStatusMessage(`Error fetching data: ${error.message}`);
            }
            setProducts([]);
        } finally {
            setIsLoading(false);
        }
    };

    // --- Fetch Products on initial mount of the page ---
    useEffect(() => {
        fetchProducts();
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []); 

    // --- Product Creation Handler (UPDATED to use showNotification) ---
    const handleCreateProduct = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsLoading(true);
        setStatusMessage('Creating new product...');

        try {
            const productToSend = { 
                name: newProduct.name, 
                price: Number(newProduct.price) 
            };

            await api.post('/products', productToSend);
            
            // Refresh the list after successful creation
            await fetchProducts(); 
            setNewProduct({ name: '', price: 0 }); // Clear form
            
            // ⭐ Use popup notification on success
            showNotification('✅ Product created successfully and list refreshed.', false);

        } catch (error: any) {
            const msg = error.response?.data?.message || error.message;
            setStatusMessage(`Creation Failed: ${msg}`);
            
            // ⭐ Use popup notification on failure
            showNotification(`❌ Creation Failed: ${msg}`, true);
        } finally {
            setIsLoading(false);
        }
    };

    // --- File Selection Handler ---
    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files.length > 0) {
            setSelectedFile(e.target.files[0]);
        } else {
            setSelectedFile(null);
        }
    };

    // --- File Upload Handler (UPDATED to use showNotification) ---
    const handleFileUpload = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!selectedFile) {
            showNotification("Please select a file to upload.", true);
            return;
        }

        setIsLoading(true);
        setStatusMessage(`Uploading file: ${selectedFile.name}...`);

        const formData = new FormData();
        formData.append('file', selectedFile); 

        try {
            const response = await api.post('/Products/upload', formData, {
                headers: { 'Content-Type': 'multipart/form-data' },
            });

            const fileName = response.data.originalName;
            
            // ⭐ Use popup notification on success
            showNotification(`✅ File uploaded successfully: ${fileName}`, false);
            setSelectedFile(null);
            if (fileInputRef.current) {
                fileInputRef.current.value = ""; 
            }
            setStatusMessage(`File '${fileName}' uploaded successfully!`);
            
        } catch (error: any) {
            const msg = error.response?.data?.message || error.message;
            
            // ⭐ Use popup notification on failure
            showNotification(`❌ File Upload Failed: ${msg}`, true);
            
            setStatusMessage(`File Upload Failed: ${msg}`);
            console.error('Upload Error:', error);
        } finally {
            setIsLoading(false);
        }
    };
    
    // --- Render Page Content ---
    return (
        <div className="dashboard-page">
            
            {/* ⭐ RENDER NOTIFICATION POPUP (TOP-LEVEL) */}
            {notification && (
                <div className={`notification-popup ${notification.isError ? 'error' : ''}`}>
                    {notification.message}
                </div>
            )}
            
            <h1>Product Management Dashboard</h1>
            
            {/* ❌ REMOVED: The persistent local status message element. */}
            
            {/* --- New Product Form --- */}
            {/* ⭐ NEW WRAPPER DIV FOR SIDE-BY-SIDE LAYOUT ⭐ */}
        <div className="dashboard-columns">
        
            {/* --- New Product Form (col-md-6) --- */}
            <div className="form-section">
                <h2>Create New Product (Admin Access)</h2>
                <form onSubmit={handleCreateProduct}>
                    {/* ... (input and button elements remain the same) ... */}
                    <input
                        type="text"
                        placeholder="Product Name"
                        required
                        value={newProduct.name}
                        onChange={(e) => setNewProduct({ ...newProduct, name: e.target.value })}
                    />
                    <input
                        type="number"
                        step="0.01"
                        placeholder="Price"
                        required
                        value={newProduct.price}
                        onChange={(e) => setNewProduct({ ...newProduct, price: Number(e.target.value) })}
                    />
                    <button type="submit" disabled={isLoading || !newProduct.name || newProduct.price <= 0}>
                        Create Product
                    </button>
                </form>
            </div>

            {/* --- Product List (col-md-6) --- */}
            <div className="list-section">
                <h2>Current Products ({products.length})</h2>
                <button onClick={fetchProducts} disabled={isLoading}>
                    Refresh Products List
                </button>
                {products.length > 0 ? (
                    <ul className="product-list">
                        {products.map((p) => (
                            <li key={p.id}>{p.name} - **${p.price.toFixed(2)}**</li>
                        ))}
                    </ul>
                ) : (
                    <p>No products found or list is empty.</p>
                )}
            </div>
        
        </div>
            {/* --- File Upload Section --- */}
            <div className="form-section file-upload-section">
                <h2>File Upload (Requires Admin Role)</h2>
                <form onSubmit={handleFileUpload}>
                    <input 
                        type="file" 
                        onChange={handleFileChange} 
                        required 
                    />
                    <button 
                        type="submit" 
                        disabled={isLoading || !selectedFile}
                    >
                        Upload File {selectedFile ? `(${selectedFile.name})` : ''}
                    </button>
                </form>
            </div>

            
            
        </div>
    );
};

export default DashboardPage;
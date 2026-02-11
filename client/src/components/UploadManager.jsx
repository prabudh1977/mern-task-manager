import { useState, useEffect } from 'react';
import axios from 'axios';
import { toast } from 'react-toastify';
import { Upload, FileText, Download } from 'lucide-react';

const UploadManager = () => {
    const [file, setFile] = useState(null);
    const [uploading, setUploading] = useState(false);
    const [lists, setLists] = useState([]);
    const [loadingLists, setLoadingLists] = useState(true);

    useEffect(() => {
        fetchLists();
    }, []);

    const fetchLists = async () => {
        try {
            const res = await axios.get('http://localhost:5000/api/upload/lists');
            setLists(res.data);
            setLoadingLists(false);
        } catch (err) {
            toast.error('Failed to fetch distributed lists');
            setLoadingLists(false);
        }
    };

    const handleFileChange = (e) => {
        setFile(e.target.files[0]);
    };

    const handleUpload = async (e) => {
        e.preventDefault();
        if (!file) {
            toast.error('Please select a file');
            return;
        }

        const formData = new FormData();
        formData.append('file', file);

        setUploading(true);
        try {
            await axios.post('http://localhost:5000/api/upload', formData, {
                headers: {
                    'Content-Type': 'multipart/form-data',
                },
            });
            toast.success('File uploaded and lists distributed successfully');
            setFile(null);
            fetchLists();
            // Reset file input if possible, but state null is enough to clear custom UI
        } catch (err) {
            toast.error(err.response?.data?.msg || 'Upload failed');
        } finally {
            setUploading(false);
        }
    };

    return (
        <div className="space-y-6">
            {/* Upload Section */}
            <div className="bg-white rounded-lg shadow p-6">
                <h3 className="text-lg font-medium text-gray-900 mb-4 flex items-center">
                    <Upload className="h-5 w-5 mr-2 text-indigo-600" />
                    Upload CSV/XLSX
                </h3>
                <form onSubmit={handleUpload} className="flex items-center space-x-4">
                    <div className="flex-1">
                        <input
                            type="file"
                            accept=".csv, .xlsx, .xls"
                            onChange={handleFileChange}
                            className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-indigo-50 file:text-indigo-700 hover:file:bg-indigo-100"
                        />
                    </div>
                    <button
                        type="submit"
                        disabled={uploading || !file}
                        className={`flex items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white ${uploading || !file ? 'bg-gray-400 cursor-not-allowed' : 'bg-indigo-600 hover:bg-indigo-700'}`}
                    >
                        {uploading ? 'Uploading...' : 'Upload & Distribute'}
                    </button>
                </form>
                <p className="mt-2 text-xs text-gray-500">
                    Supported formats: .csv, .xlsx, .xls. Expected columns: FirstName, Phone, Notes.
                </p>
            </div>

            {/* Distributed Lists */}
            <div className="bg-white rounded-lg shadow p-6">
                <h3 className="text-lg font-medium text-gray-900 mb-4 flex items-center">
                    <FileText className="h-5 w-5 mr-2 text-indigo-600" />
                    Distributed Lists
                </h3>
                {loadingLists ? (
                    <p className="text-gray-500">Loading lists...</p>
                ) : lists.length === 0 ? (
                    <p className="text-gray-500">No distributed lists found.</p>
                ) : (
                    <div className="space-y-6">
                        {lists.map((list) => (
                            <div key={list._id} className="border rounded-md p-4">
                                <div className="flex justify-between items-center mb-2">
                                    <h4 className="text-md font-semibold text-gray-800">
                                        Agent: <span className="text-indigo-600">{list.agent?.name || 'Unknown'}</span>
                                    </h4>
                                    <span className="text-xs text-gray-400">
                                        {new Date(list.createdAt).toLocaleString()}
                                    </span>
                                </div>
                                <div className="overflow-x-auto">
                                    <table className="min-w-full divide-y divide-gray-200">
                                        <thead className="bg-gray-50">
                                            <tr>
                                                <th className="px-3 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Name</th>
                                                <th className="px-3 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Phone</th>
                                                <th className="px-3 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Notes</th>
                                            </tr>
                                        </thead>
                                        <tbody className="bg-white divide-y divide-gray-200">
                                            {list.tasks.map((task, idx) => (
                                                <tr key={idx}>
                                                    <td className="px-3 py-2 whitespace-nowrap text-sm text-gray-900">{task.firstName}</td>
                                                    <td className="px-3 py-2 whitespace-nowrap text-sm text-gray-500">{task.phone}</td>
                                                    <td className="px-3 py-2 whitespace-nowrap text-sm text-gray-500">{task.tasks} {task.notes}</td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
};

export default UploadManager;

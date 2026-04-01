import React, { Component } from 'react';
import { AlertCircle, RefreshCw } from 'lucide-react';

export class ErrorBoundary extends Component<any, any> {
  constructor(props: any) {
    super(props);
    (this as any).state = { hasError: false, errorInfo: null };
  }

  static getDerivedStateFromError(error: any) {
    return { hasError: true, errorInfo: error.message };
  }

  render() {
    const { hasError, errorInfo } = (this as any).state;
    if (hasError) {
      let displayError = "Đã có lỗi xảy ra. Vui lòng thử lại sau.";
      try {
        const parsed = JSON.parse(errorInfo || "");
        if (parsed.error && parsed.error.includes("insufficient permissions")) {
          displayError = "Bạn không có quyền thực hiện thao tác này. Vui lòng liên hệ Admin.";
        }
      } catch (e) {}

      return (
        <div className="min-h-screen flex flex-col items-center justify-center p-6 bg-[#FDFCFB] text-center space-y-6">
          <div className="w-20 h-20 bg-red-100 rounded-3xl flex items-center justify-center text-red-600">
            <AlertCircle className="w-10 h-10" />
          </div>
          <div className="space-y-2">
            <h2 className="text-2xl font-serif font-bold italic">Rất tiếc!</h2>
            <p className="text-gray-500 max-w-md">{displayError}</p>
          </div>
          <button 
            onClick={() => window.location.reload()} 
            className="px-6 py-3 bg-gray-900 text-white rounded-2xl font-medium flex items-center gap-2 hover:bg-gray-800 transition-all"
          >
            <RefreshCw className="w-4 h-4" /> Tải lại trang
          </button>
        </div>
      );
    }
    return (this as any).props.children;
  }
}

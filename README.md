# Product Management System (Full Stack)

This project is a comprehensive management system featuring a **React** frontend and a **.NET 8 Web API** backend. It uses a custom Windows Authentication logic to identify users and provide role-based access.

## 📂 Project Structure
- **SampleApi**: .NET 8 Web API (Backend)
- **sampleui**: React + TypeScript + Vite (Frontend)

## ✨ Key Features
- **Automatic Identity Detection**: Identifies the corporate Network ID via the backend.
- **JWT Authentication**: Secure token-based communication between Frontend and Backend.
- **Dynamic Dashboard**: Responsive sidebar and header that displays user information.
- **Product Management**: Full CRUD operations for products (Admin/User views).

## 🛠️ Tech Stack
- **Frontend**: React 18, TypeScript, Axios, React Router, CSS3.
- **Backend**: ASP.NET Core 8, Entity Framework Core, SQL Server.

## 🚀 Getting Started

### Backend (SampleApi)
1. Navigate to `SampleApi/`.
2. Update the Connection String in `appsettings.json`.
3. Run `dotnet run`.

### Frontend (sampleui)
1. Navigate to `sampleui/`.
2. Install dependencies: `npm install`.
3. Start the development server: `npm run dev`.
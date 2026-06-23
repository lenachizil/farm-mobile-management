# AgroFlow - mobile application for livestock and agricultural farm management.

AgroFlow is a full-stack mobile application designed to help farmers manage livestock, agricultural resources and daily farm activities in a single platform.

The application supports multi-user access, offline work, task management, inventory tracking and farm performance reporting.

## Screenshots

<table>
  <tr>
    <td align="center">
      <img src="./screenshots/login.png" width="220"/><br/>
      <b>Login</b>
    </td>
    <td align="center">
      <img src="./screenshots/home.png" width="220"/><br/>
      <b>Home</b>
    </td>
    <td align="center">
      <img src="./screenshots/tasks.png" width="220"/><br/>
      <b>Task Management</b>
    </td>
  </tr>
  <tr>
    <td align="center">
      <img src="./screenshots/animal.png" width="220"/><br/>
      <b>Animal Profile</b>
    </td>
    <td align="center">
      <img src="./screenshots/resources.png" width="220"/><br/>
      <b>Resource Management</b>
    </td>
    <td align="center">
      <img src="./screenshots/report.png" width="220"/><br/>
      <b>Reports & Analytics</b>
    </td>
  </tr>
</table>

## Features

### Authentication & Authorization
- JWT authentication
- Role-based access control (Owner / Employee)
- Secure password hashing
- Mandatory password change on first login for employees

### Farm Management
- Create and manage a farm
- Organize the farm into subdivisions
- Assign employees to subdivisions

### Task Management
- Create, edit and assign tasks
- Track task status (New, In Progress, Completed, Cancelled)
- In-app notifications
- Activity history tracking

### Animal Management
- Manage livestock records
- Store animal information and photos
- Generate and scan QR codes for faster animal identification
- Maintain animal history and logs

### Resource Management
- Inventory management
- Stock movement tracking
- Low stock alerts

### Reporting & Analytics
- Reports and statistics
- Farm performance monitoring
- Export reports to Excel or PDF

### Offline-First Functionality
- Local data storage using SQLite
- Work without internet connection
- Automatic synchronization when connection is restored


## Tech Stack
- TypeScript 
- Node.js 
- NestJS 
- PostgreSQL 
- SQLite 
- Prisma 
- React Native 
- Expo 
- Redux Toolkit 
- Postman 
- Firebase Storage


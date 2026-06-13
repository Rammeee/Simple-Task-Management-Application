# Node.js CRUD API with MySQL

A simple REST API for performing CRUD operations on tasks using Node.js and MySQL.

## Prerequisites

- Node.js (v14 or higher)
- MySQL Server

## Installation

1. Clone or navigate to the project directory:
   ```bash
   cd CRUD_OP
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

## Database Setup

1. Create a MySQL database and user (if needed):
   ```sql
   CREATE DATABASE taskdb;
   ```

2. Update database credentials in `db.js`:
   ```javascript
   const pool = mysql.createPool({
     host: 'localhost',
     user: 'your_mysql_username',
     password: 'your_mysql_password',
     database: 'taskdb',
     // ...
   });
   ```

3. Run the schema to create the tasks table:
   ```bash
   mysql -u root -p taskdb < schema.sql
   ```
   Or execute the SQL commands manually in your MySQL client.

## Running the Server

Start the server:
```bash
npm start
```

The server will run on `http://localhost:3000`

## API Endpoints

### Create a Task
**POST** `/tasks`

Request body:
```json
{
  "title": "Task title",
  "description": "Task description",
  "status": "pending"
}
```

Response:
```json
{
  "id": 1,
  "title": "Task title",
  "description": "Task description",
  "status": "pending"
}
```

### Get All Tasks
**GET** `/tasks`

Response:
```json
[
  {
    "id": 1,
    "title": "Task title",
    "description": "Task description",
    "status": "pending",
    "created_at": "2024-01-01T00:00:00.000Z",
    "updated_at": "2024-01-01T00:00:00.000Z"
  }
]
```

### Get Single Task
**GET** `/tasks/:id`

Response:
```json
{
  "id": 1,
  "title": "Task title",
  "description": "Task description",
  "status": "pending",
  "created_at": "2024-01-01T00:00:00.000Z",
  "updated_at": "2024-01-01T00:00:00.000Z"
}
```

### Update a Task
**PUT** `/tasks/:id`

Request body:
```json
{
  "title": "Updated title",
  "description": "Updated description",
  "status": "completed"
}
```

Response:
```json
{
  "id": 1,
  "title": "Updated title",
  "description": "Updated description",
  "status": "completed"
}
```

### Delete a Task
**DELETE** `/tasks/:id`

Response:
```json
{
  "message": "Task deleted successfully"
}
```

## Testing the API

You can test the API using tools like:
- curl
- Postman
- Insomnia
- Any HTTP client

Example using curl:
```bash
# Create a task
curl -X POST http://localhost:3000/tasks \
  -H "Content-Type: application/json" \
  -d '{"title":"My Task","description":"Task description","status":"pending"}'

# Get all tasks
curl http://localhost:3000/tasks

# Get single task
curl http://localhost:3000/tasks/1

# Update task
curl -X PUT http://localhost:3000/tasks/1 \
  -H "Content-Type: application/json" \
  -d '{"title":"Updated Task","description":"Updated description","status":"completed"}'

# Delete task
curl -X DELETE http://localhost:3000/tasks/1
```

## Task Status Values

- `pending` - Task is not started
- `in_progress` - Task is currently being worked on
- `completed` - Task is finished

## Project Structure

```
CRUD_OP/
├── package.json      # Project dependencies and scripts
├── db.js            # MySQL database connection
├── server.js        # Main server with API endpoints
├── schema.sql       # Database schema
└── README.md        # This file
```

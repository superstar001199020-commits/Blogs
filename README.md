# Blog API

A RESTful API for managing blog posts and writers built with Node.js and Express.

## Features

- Create, read, update, and delete blog posts
- Manage writers/authors
- RESTful API design
- CORS enabled for cross-origin requests
- Health check endpoint
- Ready for serverless deployment (Vercel)

## Tech Stack

- **Node.js** - Runtime environment
- **Express.js** - Web framework
- **UUID** - Unique identifier generation
- **CORS** - Cross-origin resource sharing

## API Endpoints

### Blog Endpoints

- `GET /api/blogs` - Get all blogs
- `GET /api/blogs/:id` - Get blog by ID
- `POST /api/blogs` - Create a new blog
- `PUT /api/blogs/:id` - Update a blog
- `DELETE /api/blogs/:id` - Delete a blog

### Writer Endpoints

- `GET /api/writers` - Get all writers
- `GET /api/writers/:id` - Get writer by ID
- `POST /api/writers` - Create a new writer
- `PUT /api/writers/:id` - Update a writer
- `DELETE /api/writers/:id` - Delete a writer

### Other Endpoints

- `GET /` - API status check
- `GET /health` - Health check endpoint

## Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd Blog-post
```

2. Install dependencies:
```bash
npm install
```

3. Create a `.env` file (optional):
```env
PORT=4000
NODE_ENV=development
```

4. Start the server:
```bash
# Development mode
npm run dev

# Production mode
npm start
```

## Deployment

### Vercel

This project is configured for Vercel deployment. Simply connect your GitHub repository to Vercel or use the Vercel CLI:

```bash
npm i -g vercel
vercel
```

See `DEPLOYMENT.md` for detailed deployment instructions.

## Project Structure

```
├── api/
│   └── index.js          # Vercel serverless function entry point
├── src/
│   ├── app.js            # Express app configuration
│   ├── config/           # Configuration files
│   ├── domains/          # Domain logic (blog, writer)
│   │   ├── blog/
│   │   │   ├── blog.controller.js
│   │   │   ├── blog.service.js
│   │   │   └── blog.model.js
│   │   └── writer/
│   │       ├── writer.controller.js
│   │       ├── writer.service.js
│   │       └── writer.model.js
│   ├── middlewares/      # Express middlewares
│   ├── routes/           # API routes
│   └── mockData.js       # Mock data storage
├── server.js             # Server entry point
├── package.json          # Dependencies and scripts
└── vercel.json           # Vercel configuration
```

## License

MIT

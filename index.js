const http = require("http");
const url = require("url");

let tasks = [
  { id: 1, 
    title: "Finish assignment", 
    description: "Complete Node.js task", 
    status: "pending", 
    createdAt: new Date().toISOString() 
  },
  { 
    id: 2, 
    title: "Review notes", 
    description: "Revise Class Notes", 
    status: "in-progress", 
    createdAt: new Date().toISOString() 
  },
];

let nextId = tasks.length > 0 ? Math.max(...tasks.map(t => t.id)) + 1 : 1;

const server = http.createServer((req, res) => {
  const parsedUrl = url.parse(req.url, true);
  const path = parsedUrl.pathname;
  const method = req.method;

  res.setHeader("Content-Type", "application/json");
  
  // GET/tasks
  if (method === "GET" && path === "/tasks") {
    res.writeHead(200);
    res.end(JSON.stringify({
      success: true,
      message: "200 OK - Task Retrieved",
      data: tasks
    }));
  }

  // GET/tasks/:id
  else if (method === "GET" && path.startsWith("/tasks/")) {
    const id = parseInt(path.split("/")[2]);
    const task = tasks.find(t => t.id === id);
    if (task) {
      res.writeHead(200);
      res.end(JSON.stringify({ success: true, message: "200 OK - Task Retrieved", data: task }));
    } else {
      res.writeHead(404);
      res.end(JSON.stringify({ success: false, message: "404 Not Found - Task not found" }));
    }
  }
  // POST/tasks
  else if (method === "POST" && path === "/tasks") {
    let body = "";
    req.on("data", chunk => body += chunk.toString());
    req.on("end", () => {
      try{
        const newTask = JSON.parse(body);

        // Title and description Validation
        if (!newTask.title || !newTask.description) {
          res.writeHead(400);
          return res.end(JSON.stringify({ success: false, message: "400 Bad Request - Title and description required" }));
        }

        newTask.id = nextId++;
        newTask.status = newTask.status || "pending";
        newTask.createdAt = new Date().toISOString();
        tasks.push(newTask);

        res.writeHead(201);
        res.end(JSON.stringify({ success: true, message: "201 Created - Task Created", data: newTask }));
      }
      catch {
        res.writeHead(400);
        res.end(JSON.stringify({ success: false, message: "400 Bad Request - Invalid JSON input" }));
      }
    });
  }

  // PUT/tasks/:id
  else if (method === "PUT" && path.startsWith("/tasks/")) {
    const id = parseInt(path.split("/")[2]);
    let body = "";
    req.on("data", chunk => body += chunk.toString());
    req.on("end", () => {
      const index = tasks.findIndex(t => t.id === id);
      if (index === -1) {
        res.writeHead(404);
        return res.end(JSON.stringify({ success: false, message: "404 Not Found - Task not found" }));
      }

      try {
        const updatedData = JSON.parse(body);
        const allowedStatuses = ["pending", "in-progress", "completed"];

        // Status Validation
        if (updatedData.status && !allowedStatuses.includes(updatedData.status)) {
          res.writeHead(400);
          return res.end(JSON.stringify({ success: false, message: "400 Bad Request - Invalid Status" }));
        }

        // Title and description Validation
        if (
            (updatedData.title && updatedData.title.trim() === "") ||
            (updatedData.description && updatedData.description.trim() === "")
        ) {
        res.writeHead(400);
        return res.end(JSON.stringify({
          success: false,
          message: "400 Bad Request - Title or description cannot be empty"
        }));
      }


        tasks[index] = { ...tasks[index], ...updatedData };
        res.writeHead(200);
        res.end(JSON.stringify({ success: true, message: "200 OK - Task Updated", data: tasks[index] }));
      } catch {
        res.writeHead(400);
        res.end(JSON.stringify({ success: false, message: "400 Bad Request - Invalid JSON input" }));
      }
    });
  }

  // DELETE/tasks/:id
  else if (method === "DELETE" && path.startsWith("/tasks/")) {
    const id = parseInt(path.split("/")[2]);
    const index = tasks.findIndex(t => t.id === id);
    if (index !== -1) {
      tasks.splice(index, 1);
      res.writeHead(200);
      res.end(JSON.stringify({ success: true, message: "200 OK - Task deleted successfully" }));
    } else {
      res.writeHead(404);
      res.end(JSON.stringify({ success: false, message: "404 Not Found - Task not found" }));
    }
  }

  else {
    res.writeHead(404);
    res.end(JSON.stringify({ success: false, message: "404 Not found - Route not found" }));
  }
})

server.listen(3000, () => {
    console.log("Task Manager Server running");
})
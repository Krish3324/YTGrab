App.jsx:-


import React, { useState, useEffect } from 'react';
import './App.css';

function App() {

    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [phone, setPhone] = useState('');
    const [age, setAge] = useState('');
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');

    const [students, setStudents] = useState([]);
    const [editId, setEditId] = useState(null);

    // READ
    const getStudents = async () => {
        const response = await fetch('http://localhost:5000/students');
        const data = await response.json();
        setStudents(data);
    };

    useEffect(() => {
        getStudents();
    }, []);

    // CREATE AND UPDATE
    const handleSubmit = async (e) => {
        e.preventDefault();

        if (password !== confirmPassword) {
            alert('Password does not match');
            return;
        }

        const student = {
            name,
            email,
            phone,
            age,
            password
        };

        if (editId) {

            // UPDATE
            await fetch(`http://localhost:5000/update/${editId}`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(student)
            });

            alert('Student Updated Successfully');
            setEditId(null);

        } else {

            // CREATE
            await fetch('http://localhost:5000/add', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(student)
            });

            alert('Student Added Successfully');
        }

        setName('');
        setEmail('');
        setPhone('');
        setAge('');
        setPassword('');
        setConfirmPassword('');

        getStudents();
    };

    // EDIT
    const editStudent = (student) => {

        setName(student.name);
        setEmail(student.email);
        setPhone(student.phone);
        setAge(student.age);

        setPassword(student.password);
        setConfirmPassword(student.password);

        setEditId(student._id);
    };

    // DELETE
    const deleteStudent = async (id) => {

        if (window.confirm('Are you sure you want to delete?')) {

            await fetch(`http://localhost:5000/delete/${id}`, {
                method: 'DELETE'
            });

            alert('Student Deleted Successfully');
            getStudents();
        }
    };

    return (
        <div className="container">

            <h1>Student Management System</h1>

            <h2>{editId ? 'Update Student' : 'Add Student'}</h2>

            <form onSubmit={handleSubmit}>

                <input
                    type="text"
                    placeholder="Enter Name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    required
                />

                <input
                    type="email"
                    placeholder="Enter Email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                />

                <input
                    type="text"
                    placeholder="Enter Phone Number"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    required
                />

                <input
                    type="number"
                    placeholder="Enter Age"
                    value={age}
                    onChange={(e) => setAge(e.target.value)}
                    required
                />

                <input
                    type="password"
                    placeholder="Enter Password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                />

                <input
                    type="password"
                    placeholder="Confirm Password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    required
                />

                <button type="submit">
                    {editId ? 'Update Student' : 'Add Student'}
                </button>

                {editId && (
                    <button
                        type="button"
                        onClick={() => {
                            setEditId(null);
                            setName('');
                            setEmail('');
                            setPhone('');
                            setAge('');
                            setPassword('');
                            setConfirmPassword('');
                        }}
                    >
                        Cancel
                    </button>
                )}

            </form>

            <h2>Student Records</h2>

            <table border="1" cellPadding="10">

                <thead>
                    <tr>
                        <th>Name</th>
                        <th>Email</th>
                        <th>Phone</th>
                        <th>Age</th>
                        <th>Actions</th>
                    </tr>
                </thead>

                <tbody>

                    {students.map((student) => (

                        <tr key={student._id}>

                            <td>{student.name}</td>
                            <td>{student.email}</td>
                            <td>{student.phone}</td>
                            <td>{student.age}</td>

                            <td>
                                <button onClick={() => editStudent(student)}>
                                    Edit
                                </button>

                                <button onClick={() => deleteStudent(student._id)}>
                                    Delete
                                </button>
                            </td>

                        </tr>

                    ))}

                </tbody>

            </table>

        </div>
    );
}

export default App;






server.js:-

const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');

const app = express();

app.use(cors());
app.use(express.json());

// MongoDB Connection
mongoose.connect('mongodb://127.0.0.1:27017/firstprac')
.then(() => console.log('MongoDB Connected Successfully'))
.catch((err) => console.log(err));

// Schema
const studentSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true
    },

    email: {
        type: String,
        required: true
    },

    phone: {
        type: String,
        required: true
    },

    age: {
        type: Number,
        required: true
    },

    password: {
        type: String,
        required: true
    }
});

// Model
const Student = mongoose.model('Student', studentSchema);

// CREATE
app.post('/add', async (req, res) => {
    try {
        const student = new Student(req.body);
        await student.save();

        res.send('Student Added Successfully');
    } catch (err) {
        res.status(400).send(err.message);
    }
});

// READ
app.get('/students', async (req, res) => {
    try {
        const students = await Student.find();
        res.json(students);
    } catch (err) {
        res.status(500).send(err.message);
    }
});

// UPDATE
app.put('/update/:id', async (req, res) => {
    try {
        await Student.findByIdAndUpdate(
            req.params.id,
            req.body,
            { runValidators: true }
        );

        res.send('Student Updated Successfully');
    } catch (err) {
        res.status(400).send(err.message);
    }
});

// DELETE
app.delete('/delete/:id', async (req, res) => {
    try {
        await Student.findByIdAndDelete(req.params.id);
        res.send('Student Deleted Successfully');
    } catch (err) {
        res.status(400).send(err.message);
    }
});

// Server Start
app.listen(5000, () => {
    console.log('Server running on port 5000');
});





======================Axios and formik=====================

server.js:-


const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");

const app = express();

app.use(cors());
app.use(express.json());

// 1. MongoDB Connection
mongoose.connect("mongodb://127.0.0.1:27017/studentDB")
    .then(() => console.log("MongoDB Connected Successfully"))
    .catch((err) => console.log(err));

// 2. Create Schema
const studentSchema = new mongoose.Schema({
    name: {
        type: String,
        required: [true, "Name is required"],
        trim: true,
        minlength: [3, "Name must be at least 3 characters"]
    },
    email: {
        type: String,
        required: [true, "Email is required"],
        unique: true,
        lowercase: true,
        trim: true,
        match: [/^[^\s@]+@[^\s@]+\.[^\s@]+$/, "Invalid email"]
    },
    phone: {
        type: String,
        required: [true, "Phone number is required"],
        match: [/^[0-9]{10}$/, "Phone must be exactly 10 digits"]
    },
    age: {
        type: Number,
        required: [true, "Age is required"],
        min: [1, "Age must be at least 1"],
        max: [100, "Age cannot exceed 100"]
    },
    password: {
    type: String,
    required: true,
    minlength: 6
}
});

// 3. Create Model
const Student = mongoose.model("Student", studentSchema);

// 4. CREATE - Add Student
app.post("/students", async (req, res) => {
    try {
        const student = await Student.create(req.body);
        res.status(201).json(student);
    } catch (err) {
        res.status(400).json({ message: err.message });
    }
});

// 5. READ - Get All Students
app.get("/students", async (req, res) => {
    try {
        const students = await Student.find();
        res.json(students);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// 6. UPDATE - Update Student
app.put("/students/:id", async (req, res) => {
    try {
        const student = await Student.findByIdAndUpdate(
            req.params.id,
            req.body,
            { new: true, runValidators: true }
        );

        if (!student) {
            return res.status(404).json({ message: "Student not found" });
        }

        res.json(student);
    } catch (err) {
        res.status(400).json({ message: err.message });
    }
});

// 7. DELETE - Delete Student
app.delete("/students/:id", async (req, res) => {
    try {
        const student = await Student.findByIdAndDelete(req.params.id);

        if (!student) {
            return res.status(404).json({ message: "Student not found" });
        }

        res.json({ message: "Student deleted successfully" });
    } catch (err) {
        res.status(400).json({ message: err.message });
    }
});

// 8. Start Server
app.listen(5000, () => {
    console.log("Server running on port 5000");
});





App.jsx:-




import React, { useEffect, useState } from "react";
import axios from "axios";
import { useFormik } from "formik";
import * as Yup from "yup";

const API = "http://localhost:5000/students";

function App() {

  const [students, setStudents] = useState([]);
  const [editId, setEditId] = useState(null);

  // GET - Fetch Students
  const getStudents = async () => {
    try {
      const res = await axios.get(API);
      setStudents(res.data);
    } catch (err) {
      alert(err.response?.data?.message || "Error fetching students");
    }
  };

  useEffect(() => {
    getStudents();
  }, []);

  // Formik + Yup Validation
  const formik = useFormik({
    initialValues: {
      name: "",
      email: "",
      phone: "",
      age: "",
      password: "",
      confirmPassword: ""
    },

    validationSchema: Yup.object({
      name: Yup.string()
        .trim()
        .min(3, "Minimum 3 characters")
        .required("Name is required"),

      email: Yup.string()
        .email("Invalid email")
        .required("Email is required"),

      phone: Yup.string()
        .matches(/^[0-9]{10}$/, "Enter 10 digit phone number")
        .required("Phone is required"),

      age: Yup.number()
        .typeError("Age must be a number")
        .integer("Age must be a whole number")
        .min(1, "Minimum age is 1")
        .max(100, "Maximum age is 100")
        .required("Age is required"),

      password: Yup.string()
        .min(6, "Minimum 6 characters")
        .required("Password is required"),

      confirmPassword: Yup.string()
        .oneOf([Yup.ref("password")], "Password does not match")
        .required("Confirm password is required"),
    }),

    onSubmit: async (values, { resetForm }) => {
      try {
        if (editId) {
          // UPDATE
          await axios.put(`${API}/${editId}`, values);
          alert("Student Updated Successfully");
          setEditId(null);
        } else {
          // CREATE
          await axios.post(API, values);
          alert("Student Added Successfully");
        }

        resetForm();
        getStudents();

      } catch (err) {
        alert(err.response?.data?.message || "Something went wrong");
      }
    }
  });

  // EDIT Student
  const editStudent = (student) => {
    setEditId(student._id);

    formik.setValues({
      name: student.name,
      email: student.email,
      phone: student.phone,
      age: student.age,
      password: "",
      confirmPassword: ""
    });
  };

  // DELETE Student
  const deleteStudent = async (id) => {
    if (window.confirm("Are you sure you want to delete?")) {
      try {
        await axios.delete(`${API}/${id}`);
        alert("Student Deleted Successfully");
        getStudents();
      } catch (err) {
        alert(err.response?.data?.message || "Delete failed");
      }
    }
  };

  return (
    <div style={{ padding: "30px", fontFamily: "Arial" }}>

      <h1>Student CRUD Application</h1>

      <h2>{editId ? "Update Student" : "Add Student"}</h2>

      <form onSubmit={formik.handleSubmit}>

        <div>
          <input
            type="text"
            name="name"
            placeholder="Enter Name"
            value={formik.values.name}
            onChange={formik.handleChange}
            onBlur={formik.handleBlur}
          />
          {formik.touched.name && formik.errors.name &&
            <p style={{ color: "red" }}>{formik.errors.name}</p>}
        </div>

        <br />

        <div>
          <input
            type="email"
            name="email"
            placeholder="Enter Email"
            value={formik.values.email}
            onChange={formik.handleChange}
            onBlur={formik.handleBlur}
          />
          {formik.touched.email && formik.errors.email &&
            <p style={{ color: "red" }}>{formik.errors.email}</p>}
        </div>

        <br />

        <div>
          <input
            type="text"
            name="phone"
            placeholder="Enter Phone Number"
            value={formik.values.phone}
            onChange={formik.handleChange}
            onBlur={formik.handleBlur}
          />
          {formik.touched.phone && formik.errors.phone &&
            <p style={{ color: "red" }}>{formik.errors.phone}</p>}
        </div>

        <br />

        <div>
          <input
            type="number"
            name="age"
            placeholder="Enter Age"
            value={formik.values.age}
            onChange={formik.handleChange}
            onBlur={formik.handleBlur}
          />
          {formik.touched.age && formik.errors.age &&
            <p style={{ color: "red" }}>{formik.errors.age}</p>}
        </div>

        <br />

        <div>
          <input
            type="password"
            name="password"
            placeholder="Enter Password *"
            value={formik.values.password}
            onChange={formik.handleChange}
            onBlur={formik.handleBlur}
          />

          {formik.touched.password && formik.errors.password && (
            <p style={{ color: "red" }}>{formik.errors.password}</p>
          )}

          <br /><br />

          {/* Confirm Password */}
          <input
            type="password"
            name="confirmPassword"
            placeholder="Confirm Password *"
            value={formik.values.confirmPassword}
            onChange={formik.handleChange}
            onBlur={formik.handleBlur}
          />

          {formik.touched.confirmPassword && formik.errors.confirmPassword && (
            <p style={{ color: "red" }}>{formik.errors.confirmPassword}</p>
          )}

          <br /><br />


        </div>


        <button type="submit">
          {editId ? "Update Student" : "Add Student"}
        </button>

        {editId && (
          <button
            type="button"
            onClick={() => {
              setEditId(null);
              formik.resetForm();
            }}
          >
            Cancel
          </button>
        )}

      </form>

      <hr />

      <h2>Student List</h2>

      <table border="1" cellPadding="10" cellSpacing="0">
        <thead>
          <tr>
            <th>Name</th>
            <th>Email</th>
            <th>Phone</th>
            <th>Age</th>
            <th>Actions</th>
          </tr>
        </thead>

        <tbody>
          {students.map((student) => (
            <tr key={student._id}>
              <td>{student.name}</td>
              <td>{student.email}</td>
              <td>{student.phone}</td>
              <td>{student.age}</td>

              <td>
                <button
                  onClick={() => editStudent(student)}
                >
                  Edit
                </button>

                <button
                  onClick={() => deleteStudent(student._id)}
                >
                  Delete
                </button>
              </td>
            </tr>
          ))}

          {students.length === 0 && (
            <tr>
              <td colSpan="5">No Students Found</td>
            </tr>
          )}
        </tbody>
      </table>

    </div>
  );
}

export default App;


=================fs code===========

    registration form

Server.js:
const express = require("express"); 
const fs = require("fs");
const querystring = require("querystring"); 
const app = express();
app.get("/", (req, res) => {
res.sendFile( dirname + "/form.html");
});
app.post("/submit", (req, res) => { 
let data = "";
req.on("data", (chunk) =>
data += chunk;});
req.on("end", () => {
const student = querystring.parse(data);
const details =
"Name: " + student.name +
"\nEnrollment Number: " + student.enrollment + 
"\nEmail: " + student.email +
"\nCourse: " + student.course + "\n\n"; 
fs.appendFile("student.txt", details, (err) => { 
if (err) {
res.send("Errorstoring data");
} else {
res.send("Student details stored successfully");
}});});});app.listen(3000, () => {

console.log("Server running on http://localhost:3000");
});
form.html:
<!DOCTYPE html>
<html>
<body>
<form action="/submit" method="POST">
Name: <input type="text" name="name"><br><br>
Enrollment Number: <input type="text" name="enrollment"><br><br> 
Email: <input type="email" name="email"><br><br>
Course: <input type="text" name="course"><br><br>
<button type="submit">Submit</button>
</form>
</body>
</html>








===========fs code for reading html file=============


    Server.js:
const fs = require("fs"); 
fs.readFile("index.html", "utf8", (err, data) => { 
if (err) {
console.log("Error reading file");
} else {
fs.writeFile("content.txt", data, (err) => { 
if (err) {
console.log("Error writing file");
} else {
console.log("HTML content stored successfully in content.txt");
}
});
}
});
Index.html:
<!DOCTYPE html>
<html>
<body>
<h1>Student Information</h1>
<p>List of subjects:</p>
<ul>
<li>JavaScript</li>
<li>Node.js</li>
<li>React</li>
<li>MongoDB</li>

</ul>
</body>
</html>






=================txt color change=========

    App.jsx:
import React, { useRef, useState } from "react"; 
import "./App.css";
function App() {
const inputRef = useRef(null); 
const [text, setText] = useState("");
const [color, setColor] = useState("blue"); 
const focusInput = () => { 
inputRef.current.focus();
};
return (
<div className="container">
<h1>useRef Example</h1><br></br>
<input 
ref={inputRef} 
type="text"
placeholder="Enter text" 
value={text}
onChange={(e) => setText(e.target.value)} 
style={{ color: color }}
/><br></br>
<select value={color} onChange={(e) => setColor(e.target.value)}>
<option value="blue">Blue</option>
<option value="red">Red</option>
<option value="green">Green</option>
<option value="purple">Purple</option>
</select><br></br>
    <button onClick={focusInput}>Focus Input</button><br></br>
<h2 style={{ color: color }}>{text}</h2>
</div>
);
    }


==============routes,route,link==============

    import React from "react";
import { BrowserRouter, Routes, Route, Link } from "react-router-dom"; 
import "bootstrap/dist/css/bootstrap.min.css";
function App() { 
return (
<BrowserRouter>
{/* Header */}
<header className="bg-dark p-3">
<div className="container">
<h3 className="text-white">My Website</h3>
<div>
<Link className="btn btn-light m-1" to="/">Home
</Link>
<Link className="btn btn-light m-1" to="/about"> 
About
</Link>
<Link className="btn btn-light m-1" to="/services"> 
Services
</Link>
<Link className="btn btn-light m-1" to="/products"> 
Products
</Link>
<Link className="btn btn-light m-1" to="/contact"> 
Contact
</Link>
</div>
</div>

</header>
{/* Pages */}
<Routes>
<Route path="/" element={<Home />} />
<Route path="/about" element={<About />} />
<Route path="/services" element={<Services />} />
<Route path="/products" element={<Products />} />
<Route path="/contact" element={<Contact />} />
</Routes>
</BrowserRouter>
);
}
function Home() {
return <h1 className="text-center mt-5">Home Page</h1>;}
function About() {
return <h1 className="text-center mt-5">About Page</h1>;
}
function Services() {
return <h1 className="text-center mt-5">Services Page</h1>;
}
function Products() {
return <h1 className="text-center mt-5">Products Page</h1>;
}
function Contact() {
return <h1 className="text-center mt-5">Contact Page</h1>;
}
export default App;




    ==================display time============

        CurrentTime.js:
import React, { useState, useEffect } from "react";
function CurrentTime() {
const [time, setTime] = useState(new Date()); 
useEffect(() => {
const timer = setInterval(() => { 
setTime(new Date()); }, 1000);
return () => {
clearInterval(timer);
}; }, []);
return (
<div>
<h2>Current Time</h2>
<p>{time.toLocaleTimeString()}</p>
<p>{time.toLocaleDateString()}</p>
</div>
);
}
export default CurrentTime;
App.jsx:
import CurrentTime from "./CurrentTime"; 
function App() {
return (<div>
<CurrentTime />
</div> ); }export default App;






=======single file crud


App.jsx:
import React, { useState, useEffect } from "react";
import { BrowserRouter, Routes, Route, Link, useNavigate, useParams } 
from "react-router-dom";
import axios from "axios";
import "bootstrap/dist/css/bootstrap.min.css"; 
const API = "https://fakestoreapi.com/products";
function ProductList() {
const [products, setProducts] = useState([]); 
const [msg, setMsg] = useState("");
useEffect(() => {
axios.get(API).then((res) => setProducts(res.data));
}, []);
const remove = (id) => { 
axios.delete(`${API}/${id}`).then(() => { 
setProducts(products.filter((p) => p.id !== id)); 
setMsg("Product deleted successfully");
});
};
return (
<div>
<h3>Products</h3>
{msg && <div className="alert alert-success">{msg}</div>}
<table className="table table-bordered">
<thead>
<tr><th>ID</th><th>Title</th><th>Price</th><th>Action</th></tr>
</thead>
<tbody>
{products.map((p) => (
<tr key={p.id}>
<td>{p.id}</td><td>{p.title}</td><td>${p.price}</td>
<td>
<Link className="btn btn-warning btn-sm me-2" 
to={`/edit/${p.id}`}>Edit</Link>
<button className="btn btn-danger btn-sm" 
onClick={() => remove(p.id)}>Delete</button>
</td>
</tr>
))}
    </tbody>
</table>
</div>
);
}
function ProductForm() { 
const { id } = useParams();
const navigate = useNavigate();
const [product, setProduct] = useState({ title: "", price: "" });
useEffect(() => {
if (id) axios.get(`${API}/${id}`).then((res) => setProduct(res.data));
}, [id]);
const handleChange = (e) =>
setProduct({ ...product, [e.target.name]: e.target.value });
const handleSubmit = (e) => { 
e.preventDefault();
if (id) {
axios.put(`${API}/${id}`, product).then(() => { 
alert("Product updated successfully"); 
navigate("/");
});
} else {
axios.post(API, product).then(() => { 
alert("Product added successfully"); 
navigate("/");
});
}
};
return (
<form onSubmit={handleSubmit}>
<h3>{id ? "Edit Product" : "Add Product"}</h3>
<label>Title</label>
<input className="form-control mb-3" name="title" 
value={product.title} onChange={handleChange} />
<label>Price</label>
<input className="form-control mb-3" name="price" 
value={product.price} onChange={handleChange} />
<button className="btn btn-primary">{id ? "Update" : "Add"} Product</button>
</form>
);
}
function App() { 
return (
<BrowserRouter>
<nav className="navbar navbar-dark bg-dark px-3">

 <span className="navbar-brand">Product App</span>
<div>
<Link className="btn btn-light btn-sm me-2" to="/">Products</Link>
<Link className="btn btn-light btn-sm" to="/add">Add Product</Link>
</div>
</nav>
<div className="container mt-4">
<Routes>
<Route path="/" element={<ProductList />} />
<Route path="/add" element={<ProductForm />} />
<Route path="/edit/:id" element={<ProductForm />} />
</Routes>
</div>
</BrowserRouter>
);
}
export default App   

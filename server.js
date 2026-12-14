App.jsx:-


import React, { useState, useEffect } from 'react';
import './App.css';

function App() {

    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [age, setAge] = useState('');

    const [students, setStudents] = useState([]);
    const [editId, setEditId] = useState(null);

    // READ OPERATION
    const getStudents = async () => {

        const response = await fetch(
            'http://localhost:5000/students'
        );

        const data = await response.json();

        setStudents(data);
    };

    useEffect(() => {
        getStudents();
    }, []);

    // CREATE AND UPDATE OPERATION
    const handleSubmit = async (e) => {

        e.preventDefault();

        const student = {
            name,
            email,
            age
        };

        if (editId) {

            // UPDATE
            await fetch(
                `http://localhost:5000/update/${editId}`,
                {
                    method: 'PUT',
                    headers: {
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify(student)
                }
            );

            alert('Student Updated Successfully');

            setEditId(null);

        } else {

            // CREATE
            await fetch(
                'http://localhost:5000/add',
                {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify(student)
                }
            );

            alert('Student Added Successfully');
        }

        setName('');
        setEmail('');
        setAge('');

        getStudents();
    };

    // EDIT OPERATION
    const editStudent = (student) => {

        setName(student.name);
        setEmail(student.email);
        setAge(student.age);

        setEditId(student._id);
    };

    // DELETE OPERATION
    const deleteStudent = async (id) => {

        await fetch(
            `http://localhost:5000/delete/${id}`,
            {
                method: 'DELETE'
            }
        );

        alert('Student Deleted Successfully');

        getStudents();
    };

    return (
        <div className="container">

            <h1>Student Management System</h1>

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
                    type="number"
                    placeholder="Enter Age"
                    value={age}
                    onChange={(e) => setAge(e.target.value)}
                    required
                />

                <button type="submit">
                    {editId ? 'Update Student' : 'Add Student'}
                </button>

            </form>

            <h2>Student Records</h2>

            <table>

                <thead>
                    <tr>
                        <th>Name</th>
                        <th>Email</th>
                        <th>Age</th>
                        <th>Action</th>
                    </tr>
                </thead>

                <tbody>

                    {students.map((student) => (

                        <tr key={student._id}>

                            <td>{student.name}</td>
                            <td>{student.email}</td>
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

// Middleware
app.use(cors());
app.use(express.json());

// Import Model
const Student = require('./models/Student');

// MongoDB Connection
mongoose.connect('mongodb://127.0.0.1:27017/firstprac')
.then(() => {
    console.log('MongoDB Connected Successfully');
})
.catch((err) => {
    console.log(err);
});

// CREATE - Insert Student
app.post('/add', async (req, res) => {
    const student = new Student(req.body);

    await student.save();

    res.send('Student Added Successfully');
});

// READ - Display Students
app.get('/students', async (req, res) => {
    const students = await Student.find();

    res.json(students);
});

// UPDATE - Update Student
app.put('/update/:id', async (req, res) => {
    await Student.findByIdAndUpdate(
        req.params.id,
        req.body
    );

    res.send('Student Updated Successfully');
});

// DELETE - Delete Student
app.delete('/delete/:id', async (req, res) => {
    await Student.findByIdAndDelete(req.params.id);

    res.send('Student Deleted Successfully');
});

// Server Start
app.listen(5000, () => {
    console.log('Server running on port 5000');
});










backend/models/Student.js:-




const mongoose = require('mongoose');

const studentSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true
    },

    email: {
        type: String,
        required: true
    },

    age: {
        type: Number,
        required: true
    }
});

const Student = mongoose.model('Student', studentSchema);

module.exports = Student;






======================Axios=====================

only app.jsx



import React, { useState, useEffect } from 'react';
import axios from 'axios';
import './App.css';

function App() {

    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [age, setAge] = useState('');

    const [students, setStudents] = useState([]);
    const [editId, setEditId] = useState(null);

    // READ - Get all students
    const getStudents = async () => {

        const response = await axios.get(
            'http://localhost:5000/students'
        );

        setStudents(response.data);
    };

    useEffect(() => {
        getStudents();
    }, []);

    // CREATE AND UPDATE
    const handleSubmit = async (e) => {

        e.preventDefault();

        const student = {
            name: name,
            email: email,
            age: age
        };

        if (editId) {

            // UPDATE
            await axios.put(
                `http://localhost:5000/update/${editId}`,
                student
            );

            alert('Student Updated Successfully');

            setEditId(null);

        } else {

            // CREATE
            await axios.post(
                'http://localhost:5000/add',
                student
            );

            alert('Student Added Successfully');
        }

        setName('');
        setEmail('');
        setAge('');

        getStudents();
    };

    // EDIT
    const editStudent = (student) => {

        setName(student.name);
        setEmail(student.email);
        setAge(student.age);

        setEditId(student._id);
    };

    // DELETE
    const deleteStudent = async (id) => {

        await axios.delete(
            `http://localhost:5000/delete/${id}`
        );

        alert('Student Deleted Successfully');

        getStudents();
    };

    return (
        <div className="container">

            <h1>Student Management System</h1>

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
                    type="number"
                    placeholder="Enter Age"
                    value={age}
                    onChange={(e) => setAge(e.target.value)}
                    required
                />

                <button type="submit">
                    {editId ? 'Update Student' : 'Add Student'}
                </button>

            </form>

            <h2>Student Records</h2>

            <table>

                <thead>
                    <tr>
                        <th>Name</th>
                        <th>Email</th>
                        <th>Age</th>
                        <th>Action</th>
                    </tr>
                </thead>

                <tbody>

                    {students.map((student) => (

                        <tr key={student._id}>

                            <td>{student.name}</td>
                            <td>{student.email}</td>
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





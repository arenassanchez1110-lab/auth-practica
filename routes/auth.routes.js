const express = require('express');
const bcrypt = require('bcryptjs');
const { generarToken } = require('../config/jwt');
const authMiddleware = require('../middleware/auth');

const router = express.Router();

const usuarios = [];
let idCounter = 1;

router.post('/register', async (req, res) => {
  const { nombre, email, password } = req.body;

  if (!nombre || !email || !password) {
    return res.status(400).json({ error: 'Faltan datos' });
  }

  const existe = usuarios.find(u => u.email === email);
  if (existe) {
    return res.status(400).json({ error: 'Email ya registrado' });
  }

  const hash = await bcrypt.hash(password, 10);

  const nuevo = {
    id: idCounter++,
    nombre,
    email,
    passwordHash: hash,
    rol: 'USER'
  };

  usuarios.push(nuevo);

  res.status(201).json({ message: 'Usuario registrado', usuario: nuevo });
});

router.post('/login', async (req, res) => {
  const { email, password } = req.body;

  const usuario = usuarios.find(u => u.email === email);
  if (!usuario) {
    return res.status(401).json({ error: 'Credenciales inválidas' });
  }

  const valido = await bcrypt.compare(password, usuario.passwordHash);
  if (!valido) {
    return res.status(401).json({ error: 'Credenciales inválidas' });
  }

  const token = generarToken({
    id: usuario.id,
    email: usuario.email,
    rol: usuario.rol
  });

  res.json({ message: 'Login exitoso', token });
});

router.get('/profile', authMiddleware, (req, res) => {
  res.json({ message: 'Perfil del usuario', user: req.user });
});

module.exports = router;


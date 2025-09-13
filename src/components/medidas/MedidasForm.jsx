import React, { useState } from 'react';

const MedidasForm = ({ clientes, onAdd }) => {
  const [clienteId, setClienteId] = useState('');
  const [tipo, setTipo] = useState('Chacabana');
  const [medidas, setMedidas] = useState({ cuello: '', pecho: '', cintura: '', largoManga: '', largoTotal: '', cinturaP: '', cadera: '', largoP: '', tiro: '' });
  const [notas, setNotas] = useState('');

  const handleChange = e => {
    setMedidas({ ...medidas, [e.target.name]: e.target.value });
  };

  const handleSubmit = e => {
    e.preventDefault();
    onAdd({ clienteId, tipo, medidas, notas });
    setClienteId(''); setTipo('Chacabana'); setMedidas({ cuello: '', pecho: '', cintura: '', largoManga: '', largoTotal: '', cinturaP: '', cadera: '', largoP: '', tiro: '' }); setNotas('');
  };

  return (
    <form onSubmit={handleSubmit}>
      <h3>Agregar Medidas</h3>
      <select value={clienteId} onChange={e => setClienteId(e.target.value)} required>
        <option value="">Seleccione Cliente</option>
        {clientes.map(c => <option key={c.id} value={c.id}>{c.nombre}</option>)}
      </select>
      <select value={tipo} onChange={e => setTipo(e.target.value)}>
        <option>Chacabana</option>
        <option>Pantalón</option>
      </select>
      {tipo === 'Chacabana' ? (
        <>
          <input name="cuello" placeholder="Cuello" value={medidas.cuello} onChange={handleChange} />
          <input name="pecho" placeholder="Pecho" value={medidas.pecho} onChange={handleChange} />
          <input name="cintura" placeholder="Cintura" value={medidas.cintura} onChange={handleChange} />
          <input name="largoManga" placeholder="Largo de Manga" value={medidas.largoManga} onChange={handleChange} />
          <input name="largoTotal" placeholder="Largo Total" value={medidas.largoTotal} onChange={handleChange} />
        </>
      ) : (
        <>
          <input name="cinturaP" placeholder="Cintura" value={medidas.cinturaP} onChange={handleChange} />
          <input name="cadera" placeholder="Cadera" value={medidas.cadera} onChange={handleChange} />
          <input name="largoP" placeholder="Largo" value={medidas.largoP} onChange={handleChange} />
          <input name="tiro" placeholder="Tiro" value={medidas.tiro} onChange={handleChange} />
        </>
      )}
      <textarea placeholder="Notas" value={notas} onChange={e => setNotas(e.target.value)} />
      <button type="submit">Agregar</button>
    </form>
  );
};

export default MedidasForm;

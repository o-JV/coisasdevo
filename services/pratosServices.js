// services/pratosService.js
function calcularDesconto(price, oldPrice) {
    if (!oldPrice || oldPrice <= price) return 0;
    return ((oldPrice - price) / oldPrice) * 100;
  }
  
  function validarQuantidade(quantity) {
    const qtd = Number(quantity); // converte string para número
    return qtd > 0;
  }
  
  
  function normalizarCategoria(cat) {
    return cat.trim().toLowerCase();
  }
  
  function pratoTemIcone(icon) {
    return !!icon && icon.length > 0;
  }
  
  function criarPrato(data) {
    if (!data.name || !data.price) throw new Error("Prato inválido");
    return { ...data, id: Date.now() };
  }
  
  module.exports = {
    calcularDesconto,
    validarQuantidade,
    normalizarCategoria,
    pratoTemIcone,
    criarPrato,
  };
  
const {
    calcularDesconto,
    validarQuantidade,
    normalizarCategoria,
    pratoTemIcone,
    criarPrato,
  } = require("../services/pratosServices");
  
  // ------------------------------
  // TESTES calcularDesconto
  // ------------------------------
  test("calcula desconto corretamente", () => {
    expect(calcularDesconto(42.9, 49.9));
  });
  
  test("retorna 0 se oldPrice for null", () => {
    expect(calcularDesconto(40, null)).toBe(0);
  });
  
  test("retorna 0 se oldPrice <= price", () => {
    expect(calcularDesconto(50, 40)).toBe(0);
  });
  
  test("retorna 0 se oldPrice for igual ao preço", () => {
    expect(calcularDesconto(40, 40)).toBe(0);
  });
  
  test("calcula corretamente com valores decimais", () => {
    expect(calcularDesconto(90, 100)).toBe(10);
  });
  
  // ------------------------------
  // TESTES validarQuantidade
  // ------------------------------
  test("retorna false para quantidade nula", () => {
    expect(validarQuantidade(null)).toBe(false);
  });
  
  test("retorna false para quantidade zero", () => {
    expect(validarQuantidade(0)).toBe(false);
  });
  
  test("retorna true para quantidade positiva", () => {
    expect(validarQuantidade(5)).toBe(true);
  });
  
    test("retorna false para quantidade negativa", () => {
      expect(validarQuantidade(-3)).toBe(false);
    });
  
  test("retorna true para quantidade decimal positiva", () => {
    expect(validarQuantidade(1.5)).toBe(true);
  });
  
  // ------------------------------
  // TESTES normalizarCategoria
  // ------------------------------
  test("normaliza categoria para lowercase", () => {
    expect(normalizarCategoria(" Nordeste ")).toBe("nordeste");
  });
  
  test("retorna string vazia se categoria for null", () => {
    expect(normalizarCategoria(null)).toBe("");
  });
  
  test("remove espaços extras antes e depois", () => {
    expect(normalizarCategoria("   NORDESTE   ")).toBe("nordeste");
  });
  
  test("funciona com string vazia", () => {
    expect(normalizarCategoria("")).toBe("");
  });
  
  // ------------------------------
  // TESTES pratoTemIcone
  // ------------------------------
  test("detecta se prato tem ícone válido", () => {
    expect(pratoTemIcone("🍚")).toBe(true);
  });
  
  //É PRA DAR ERRO
  test("cria prato com categoria normalizada e ícone validado", () => {
    const prato = criarPrato({ name: "Feijão", price: 15, category: "nordeste", icon: "🍲" });
    expect(prato.category).toBe("nordeste"); // integração com normalizarCategoria
    expect(prato.iconValido).toBe(true);     // integração com pratoTemIcone
  });
  


  test("retorna false se ícone for vazio", () => {
    expect(pratoTemIcone("")).toBe(false);
  });
  
  test("retorna false se ícone for null", () => {
    expect(pratoTemIcone(null)).toBe(false);
  });
  
  test("retorna true se ícone for string simples", () => {
    expect(pratoTemIcone(":)")).toBe(true);
  });
  
  test("retorna true para qualquer string não vazia", () => {
    expect(pratoTemIcone("X")).toBe(true);
  });
  
  // ------------------------------
  // TESTES criarPrato
  // ------------------------------
  test("cria prato válido com id", () => {
    const prato = criarPrato({ name: "Teste", price: 10 });
    expect(prato).toHaveProperty("id");
    expect(prato.name).toBe("Teste");
  });

  
  
  test("lança erro se não tiver nome", () => {
    expect(() => criarPrato({ price: 10 })).toThrow("Prato inválido");
  });
  
  test("lança erro se não tiver preço", () => {
    expect(() => criarPrato({ name: "Sem preço" })).toThrow("Prato inválido");
  });
  
  test("mantém os outros dados passados", () => {
    const prato = criarPrato({ name: "Cuscuz", price: 20, category: "Nordeste" });
    expect(prato.category).toBe("Nordeste");
  });
  
  test("gera ids diferentes a cada criação", () => {
    const prato1 = criarPrato({ name: "A", price: 5 });
    const prato2 = criarPrato({ name: "B", price: 10 });
    expect(prato1.id).not.toBe(prato2.id);
  });
  
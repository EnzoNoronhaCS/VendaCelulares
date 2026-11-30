/* =========================================================
   DADOS DA DEMONSTRAÇÃO — tudo fictício.
   - Listas fixas (vendedores, clientes, modelos...) ficam aqui em cima: edite à vontade.
   - Vendas, estoque, OS e financeiro são gerados automaticamente a partir delas
     (sempre os mesmos números, por causa da "semente" SEMENTE).
   Depois de editar este arquivo, use "Restaurar dados iniciais" no menu do perfil.
   ========================================================= */

const HOJE = "2026-12-02";   // "data de hoje" da demonstração (dia da apresentação)
const SEMENTE = 42;           // mude para gerar outra combinação de vendas

const LOJA = { nome: "Órbita Celulares" }; // nome da loja (aparece no título da aba)

const EMPRESAS = [
  { id: 1001, nome: "Órbita Centro", cnpj: "00.000.000/0001-00" },
  { id: 1002, nome: "Órbita Shopping", cnpj: "00.000.000/0002-00" },
];

const USUARIO = { nome: "ADMINISTRADOR", iniciais: "AD", email: "admin@orbitacelulares.com.br", plano: "Pro Max", expiracao: "31/12/2026" };

/* ---------- 15 vendedores ---------- */
const VENDEDORES = [
  { id: 1, nome: "CARLOS SOUZA", email: "carlos@orbitacelulares.com.br", telefone: "(61) 90000-0101", comissao: 2, meta: 25000, ativo: true },
  { id: 2, nome: "ANA LIMA", email: "ana@orbitacelulares.com.br", telefone: "(61) 90000-0102", comissao: 1.5, meta: 30000, ativo: true },
  { id: 3, nome: "BRUNO ALVES", email: "bruno@orbitacelulares.com.br", telefone: "(61) 90000-0103", comissao: 2.5, meta: 20000, ativo: true },
  { id: 4, nome: "JULIANA ROCHA", email: "juliana@orbitacelulares.com.br", telefone: "(61) 90000-0104", comissao: 1.5, meta: 25000, ativo: true },
  { id: 5, nome: "RAFAEL MENDES", email: "rafael@orbitacelulares.com.br", telefone: "(61) 90000-0105", comissao: 2, meta: 30000, ativo: true },
  { id: 6, nome: "AMANDA CASTRO", email: "amanda@orbitacelulares.com.br", telefone: "(61) 90000-0106", comissao: 2, meta: 20000, ativo: true },
  { id: 7, nome: "FELIPE TEIXEIRA", email: "felipe@orbitacelulares.com.br", telefone: "(61) 90000-0107", comissao: 1.5, meta: 25000, ativo: true },
  { id: 8, nome: "LETÍCIA PRADO", email: "leticia@orbitacelulares.com.br", telefone: "(61) 90000-0108", comissao: 2.5, meta: 30000, ativo: true },
  { id: 9, nome: "RODRIGO NASCIMENTO", email: "rodrigo@orbitacelulares.com.br", telefone: "(61) 90000-0109", comissao: 1.5, meta: 20000, ativo: true },
  { id: 10, nome: "ISABELA FREITAS", email: "isabela@orbitacelulares.com.br", telefone: "(61) 90000-0110", comissao: 2, meta: 25000, ativo: true },
  { id: 11, nome: "LEONARDO CUNHA", email: "leonardo@orbitacelulares.com.br", telefone: "(61) 90000-0111", comissao: 2, meta: 30000, ativo: true },
  { id: 12, nome: "MARIANA LOPES", email: "mariana@orbitacelulares.com.br", telefone: "(61) 90000-0112", comissao: 1.5, meta: 20000, ativo: true },
  { id: 13, nome: "GUSTAVO REIS", email: "gustavo@orbitacelulares.com.br", telefone: "(61) 90000-0113", comissao: 2.5, meta: 25000, ativo: true },
  { id: 14, nome: "NATÁLIA PINTO", email: "natalia@orbitacelulares.com.br", telefone: "(61) 90000-0114", comissao: 1.5, meta: 30000, ativo: true },
  { id: 15, nome: "EDUARDO VIEIRA", email: "eduardo@orbitacelulares.com.br", telefone: "(61) 90000-0115", comissao: 2, meta: 20000, ativo: true },
];

/* ---------- 40 clientes + o "Cliente Padrão" (CPFs e telefones inventados) ---------- */
const CLIENTES = [
  { id: 1, nome: "CLIENTE PADRÃO", cpf: "000.000.000-00", telefone: "-", email: "-", nascimento: "", cidade: "Brasília-DF", tag: "", credito: 0 },
  { id: 2, nome: "JOÃO PEREIRA", cpf: "111.222.333-01", telefone: "(61) 98000-1001", email: "joao.pereira@email.com", nascimento: "1990-12-02", cidade: "Sobradinho-DF", tag: "", credito: 0 },
  { id: 3, nome: "MARIA OLIVEIRA", cpf: "111.222.333-02", telefone: "(61) 98000-1002", email: "maria.oliveira@email.com", nascimento: "1997-11-02", cidade: "Lago Sul-DF", tag: "Atacado", credito: 0 },
  { id: 4, nome: "PEDRO COSTA", cpf: "111.222.333-03", telefone: "(61) 98000-1003", email: "pedro.costa@email.com", nascimento: "1978-06-19", cidade: "Planaltina-DF", tag: "Recorrente", credito: 0 },
  { id: 5, nome: "LUCAS MARTINS", cpf: "111.222.333-04", telefone: "(61) 98000-1004", email: "lucas.martins@email.com", nascimento: "1985-01-03", cidade: "Asa Norte-DF", tag: "VIP", credito: 0 },
  { id: 6, nome: "FERNANDA RIBEIRO", cpf: "111.222.333-05", telefone: "(61) 98000-1005", email: "fernanda.ribeiro@email.com", nascimento: "1976-04-03", cidade: "São Sebastião-DF", tag: "VIP", credito: 50 },
  { id: 7, nome: "GABRIEL SANTOS", cpf: "111.222.333-06", telefone: "(61) 98000-1006", email: "gabriel.santos@email.com", nascimento: "1975-10-04", cidade: "Lago Norte-DF", tag: "Indicação", credito: 0 },
  { id: 8, nome: "BEATRIZ CARVALHO", cpf: "111.222.333-07", telefone: "(61) 98000-1007", email: "beatriz.carvalho@email.com", nascimento: "1975-10-19", cidade: "Jardim Botânico-DF", tag: "", credito: 0 },
  { id: 9, nome: "THIAGO ARAÚJO", cpf: "111.222.333-08", telefone: "(61) 98000-1008", email: "thiago.araujo@email.com", nascimento: "1982-12-04", cidade: "Asa Sul-DF", tag: "Atacado", credito: 50 },
  { id: 10, nome: "CAMILA NUNES", cpf: "111.222.333-09", telefone: "(61) 98000-1009", email: "camila.nunes@email.com", nascimento: "1980-05-14", cidade: "Paranoá-DF", tag: "Recorrente", credito: 0 },
  { id: 11, nome: "DIEGO FERREIRA", cpf: "111.222.333-10", telefone: "(61) 98000-1010", email: "diego.ferreira@email.com", nascimento: "1979-10-10", cidade: "Itapoã-DF", tag: "Atacado", credito: 50 },
  { id: 12, nome: "LARISSA GOMES", cpf: "111.222.333-11", telefone: "(61) 98000-1011", email: "larissa.gomes@email.com", nascimento: "1983-02-19", cidade: "Sobradinho-DF", tag: "Indicação", credito: 50 },
  { id: 13, nome: "MATEUS BARBOSA", cpf: "111.222.333-12", telefone: "(61) 98000-1012", email: "mateus.barbosa@email.com", nascimento: "1984-06-04", cidade: "Lago Sul-DF", tag: "Indicação", credito: 50 },
  { id: 14, nome: "PATRÍCIA MOURA", cpf: "111.222.333-13", telefone: "(61) 98000-1013", email: "patricia.moura@email.com", nascimento: "1976-10-02", cidade: "Planaltina-DF", tag: "", credito: 50 },
  { id: 15, nome: "VINÍCIUS DIAS", cpf: "111.222.333-14", telefone: "(61) 98000-1014", email: "vinicius.dias@email.com", nascimento: "2003-11-18", cidade: "Asa Norte-DF", tag: "Atacado", credito: 0 },
  { id: 16, nome: "ALINE MONTEIRO", cpf: "111.222.333-15", telefone: "(61) 98000-1015", email: "aline.monteiro@email.com", nascimento: "1992-08-19", cidade: "São Sebastião-DF", tag: "", credito: 0 },
  { id: 17, nome: "RICARDO BATISTA", cpf: "111.222.333-16", telefone: "(61) 98000-1016", email: "ricardo.batista@email.com", nascimento: "1991-04-26", cidade: "Lago Norte-DF", tag: "Indicação", credito: 0 },
  { id: 18, nome: "JÉSSICA CAMPOS", cpf: "111.222.333-17", telefone: "(61) 98000-1017", email: "jessica.campos@email.com", nascimento: "1987-02-19", cidade: "Jardim Botânico-DF", tag: "Recorrente", credito: 0 },
  { id: 19, nome: "ANDRÉ MOREIRA", cpf: "111.222.333-18", telefone: "(61) 98000-1018", email: "andre.moreira@email.com", nascimento: "2003-06-24", cidade: "Asa Sul-DF", tag: "", credito: 0 },
  { id: 20, nome: "TATIANE SILVA", cpf: "111.222.333-19", telefone: "(61) 98000-1019", email: "tatiane.silva@email.com", nascimento: "1994-12-05", cidade: "Paranoá-DF", tag: "Recorrente", credito: 0 },
  { id: 21, nome: "HENRIQUE DUARTE", cpf: "111.222.333-20", telefone: "(61) 98000-1020", email: "henrique.duarte@email.com", nascimento: "1998-03-25", cidade: "Itapoã-DF", tag: "", credito: 0 },
  { id: 22, nome: "PRISCILA AZEVEDO", cpf: "111.222.333-21", telefone: "(61) 98000-1021", email: "priscila.azevedo@email.com", nascimento: "2003-07-02", cidade: "Sobradinho-DF", tag: "", credito: 100 },
  { id: 23, nome: "FÁBIO CORREIA", cpf: "111.222.333-22", telefone: "(61) 98000-1022", email: "fabio.correia@email.com", nascimento: "1992-06-23", cidade: "Lago Sul-DF", tag: "Recorrente", credito: 0 },
  { id: 24, nome: "RENATA CARDOSO", cpf: "111.222.333-23", telefone: "(61) 98000-1023", email: "renata.cardoso@email.com", nascimento: "2003-10-26", cidade: "Planaltina-DF", tag: "", credito: 0 },
  { id: 25, nome: "MARCELO RAMOS", cpf: "111.222.333-24", telefone: "(61) 98000-1024", email: "marcelo.ramos@email.com", nascimento: "1977-05-16", cidade: "Asa Norte-DF", tag: "Indicação", credito: 100 },
  { id: 26, nome: "SABRINA MELO", cpf: "111.222.333-25", telefone: "(61) 98000-1025", email: "sabrina.melo@email.com", nascimento: "1976-01-24", cidade: "São Sebastião-DF", tag: "", credito: 100 },
  { id: 27, nome: "DANIEL FONSECA", cpf: "111.222.333-26", telefone: "(61) 98000-1026", email: "daniel.fonseca@email.com", nascimento: "2000-05-23", cidade: "Lago Norte-DF", tag: "Indicação", credito: 0 },
  { id: 28, nome: "CAROLINA BEZERRA", cpf: "111.222.333-27", telefone: "(61) 98000-1027", email: "carolina.bezerra@email.com", nascimento: "1994-01-15", cidade: "Jardim Botânico-DF", tag: "", credito: 0 },
  { id: 29, nome: "LUIZ FERNANDO ROCHA", cpf: "111.222.333-28", telefone: "(61) 98000-1028", email: "luiz.fernando@email.com", nascimento: "1979-08-02", cidade: "Asa Sul-DF", tag: "Atacado", credito: 0 },
  { id: 30, nome: "BRUNA TAVARES", cpf: "111.222.333-29", telefone: "(61) 98000-1029", email: "bruna.tavares@email.com", nascimento: "1990-03-24", cidade: "Paranoá-DF", tag: "VIP", credito: 0 },
  { id: 31, nome: "OTÁVIO MACHADO", cpf: "111.222.333-30", telefone: "(61) 98000-1030", email: "otavio.machado@email.com", nascimento: "1997-08-03", cidade: "Itapoã-DF", tag: "VIP", credito: 0 },
  { id: 32, nome: "ELAINE PIRES", cpf: "111.222.333-31", telefone: "(61) 98000-1031", email: "elaine.pires@email.com", nascimento: "1997-09-09", cidade: "Sobradinho-DF", tag: "Atacado", credito: 0 },
  { id: 33, nome: "SÉRGIO MATOS", cpf: "111.222.333-32", telefone: "(61) 98000-1032", email: "sergio.matos@email.com", nascimento: "1999-09-09", cidade: "Lago Sul-DF", tag: "VIP", credito: 100 },
  { id: 34, nome: "VANESSA BRITO", cpf: "111.222.333-33", telefone: "(61) 98000-1033", email: "vanessa.brito@email.com", nascimento: "1994-11-13", cidade: "Planaltina-DF", tag: "", credito: 0 },
  { id: 35, nome: "WAGNER LIMA", cpf: "111.222.333-34", telefone: "(61) 98000-1034", email: "wagner.lima@email.com", nascimento: "1977-03-05", cidade: "Asa Norte-DF", tag: "Indicação", credito: 0 },
  { id: 36, nome: "KARINA ANDRADE", cpf: "111.222.333-35", telefone: "(61) 98000-1035", email: "karina.andrade@email.com", nascimento: "1986-01-16", cidade: "São Sebastião-DF", tag: "Recorrente", credito: 200 },
  { id: 37, nome: "IGOR SAMPAIO", cpf: "111.222.333-36", telefone: "(61) 98000-1036", email: "igor.sampaio@email.com", nascimento: "1983-05-10", cidade: "Lago Norte-DF", tag: "", credito: 0 },
  { id: 38, nome: "JULIANA MOTA", cpf: "111.222.333-37", telefone: "(61) 98000-1037", email: "juliana.mota@email.com", nascimento: "1998-09-12", cidade: "Jardim Botânico-DF", tag: "Recorrente", credito: 50 },
  { id: 39, nome: "ROBERTO XAVIER", cpf: "111.222.333-38", telefone: "(61) 98000-1038", email: "roberto.xavier@email.com", nascimento: "1992-03-23", cidade: "Asa Sul-DF", tag: "Recorrente", credito: 200 },
  { id: 40, nome: "NICOLE FARIAS", cpf: "111.222.333-39", telefone: "(61) 98000-1039", email: "nicole.farias@email.com", nascimento: "1975-08-28", cidade: "Paranoá-DF", tag: "Atacado", credito: 200 },
  { id: 41, nome: "TALITA RIBAS", cpf: "111.222.333-40", telefone: "(61) 98000-1040", email: "talita.ribas@email.com", nascimento: "1997-06-15", cidade: "Paranoá-DF", tag: "Recorrente", credito: 0 },
];

/* ---------- 25 modelos de celular (preço novo / custo base, armazenamento padrão) ---------- */
const MODELOS = [
  { id: 1, marca: "Apple", modelo: "iPhone 11", gbs: [64, 128], preco: 2200, custo: 1700 },
  { id: 2, marca: "Apple", modelo: "iPhone 12", gbs: [64, 128], preco: 2700, custo: 2100 },
  { id: 3, marca: "Apple", modelo: "iPhone 13", gbs: [128, 256], preco: 3300, custo: 2600 },
  { id: 4, marca: "Apple", modelo: "iPhone 14", gbs: [128, 256], preco: 4000, custo: 3200 },
  { id: 5, marca: "Apple", modelo: "iPhone 14 Pro", gbs: [128, 256], preco: 5500, custo: 4400 },
  { id: 6, marca: "Apple", modelo: "iPhone 15", gbs: [128, 256], preco: 4800, custo: 3900 },
  { id: 7, marca: "Apple", modelo: "iPhone 15 Pro", gbs: [128, 256], preco: 6300, custo: 5100 },
  { id: 8, marca: "Apple", modelo: "iPhone 16", gbs: [128, 256], preco: 6000, custo: 4900 },
  { id: 9, marca: "Apple", modelo: "iPhone 16 Pro Max", gbs: [256, 512], preco: 9000, custo: 7500 },
  { id: 10, marca: "Samsung", modelo: "Galaxy S23", gbs: [128, 256], preco: 3300, custo: 2600 },
  { id: 11, marca: "Samsung", modelo: "Galaxy S24", gbs: [128, 256], preco: 4300, custo: 3400 },
  { id: 12, marca: "Samsung", modelo: "Galaxy S24 Ultra", gbs: [256, 512], preco: 7000, custo: 5700 },
  { id: 13, marca: "Samsung", modelo: "Galaxy A15", gbs: [128], preco: 1000, custo: 700 },
  { id: 14, marca: "Samsung", modelo: "Galaxy A25", gbs: [128, 256], preco: 1400, custo: 1050 },
  { id: 15, marca: "Samsung", modelo: "Galaxy A35", gbs: [128, 256], preco: 1800, custo: 1350 },
  { id: 16, marca: "Samsung", modelo: "Galaxy A55", gbs: [128, 256], preco: 2300, custo: 1750 },
  { id: 17, marca: "Xiaomi", modelo: "Redmi Note 13", gbs: [128, 256], preco: 1300, custo: 950 },
  { id: 18, marca: "Xiaomi", modelo: "Poco X6", gbs: [256], preco: 1900, custo: 1450 },
  { id: 19, marca: "Xiaomi", modelo: "Redmi 13C", gbs: [128], preco: 850, custo: 600 },
  { id: 20, marca: "Xiaomi", modelo: "Xiaomi 14T", gbs: [256, 512], preco: 3500, custo: 2700 },
  { id: 21, marca: "Motorola", modelo: "Moto G84", gbs: [256], preco: 1500, custo: 1100 },
  { id: 22, marca: "Motorola", modelo: "Edge 40", gbs: [256], preco: 2300, custo: 1750 },
  { id: 23, marca: "Motorola", modelo: "Edge 50 Pro", gbs: [256, 512], preco: 2900, custo: 2200 },
  { id: 24, marca: "Motorola", modelo: "Moto G54", gbs: [128, 256], preco: 1200, custo: 900 },
  { id: 25, marca: "Realme", modelo: "C67", gbs: [128], preco: 1100, custo: 800 },
];

const ACESSORIOS = [
  { nome: "Película 3D", preco: 40, custo: 10 },
  { nome: "Capinha silicone", preco: 60, custo: 15 },
  { nome: "Capinha MagSafe", preco: 90, custo: 25 },
  { nome: "Carregador 20W USB-C", preco: 120, custo: 50 },
  { nome: "Cabo USB-C 1m", preco: 50, custo: 10 },
  { nome: "Fone Bluetooth TWS", preco: 150, custo: 60 },
  { nome: "Suporte veicular", preco: 70, custo: 20 },
  { nome: "Power bank 10.000mAh", preco: 140, custo: 50 },
];

/* ---------- cadastros auxiliares ---------- */
const AUX = {
  cores: ["Preto", "Branco", "Azul", "Verde", "Roxo", "Grafite", "Dourado", "Rosa"],
  estados: ["Novo", "Seminovo", "Vitrine", "Recondicionado"],
  gbs: [64, 128, 256, 512],
  marcas: ["Apple", "Samsung", "Xiaomi", "Motorola", "Realme", "Genérico"],
  categorias: ["Smartphone", "Acessório", "Peça", "Serviço"],
  subcategorias: ["iPhone", "Android", "Película", "Capinha", "Carregador", "Áudio", "Tela", "Bateria"],
  tiposProduto: ["Aparelho", "Acessório", "Peça", "Serviço"],
  formasPagamento: ["Pix", "Dinheiro", "Cartão de crédito", "Cartão de débito", "Crediário"],
  canais: ["Loja física", "Instagram", "WhatsApp", "OLX", "Indicação"],
  tiposVenda: ["Varejo", "Atacado", "Upgrade (troca)"],
  tiposEntrega: ["Retirada na loja", "Motoboy", "Correios"],
  situacoesOS: ["Aberta", "Em análise", "Aguardando peça", "Em reparo", "Pronta", "Entregue"],
  prioridades: ["Baixa", "Média", "Alta", "Urgente"],
  tiposOS: ["Reparo", "Garantia", "Orçamento", "Instalação"],
  fornecedores: [
    { id: 1, nome: "DISTRIBUIDORA ALFA LTDA", cnpj: "00.111.222/0001-01", telefone: "(11) 90000-2001", cidade: "São Paulo-SP" },
    { id: 2, nome: "IMPORTADORA BETA", cnpj: "00.111.222/0001-02", telefone: "(61) 90000-2002", cidade: "Brasília-DF" },
    { id: 3, nome: "ACESSÓRIOS GAMA", cnpj: "00.111.222/0001-03", telefone: "(62) 90000-2003", cidade: "Goiânia-GO" },
    { id: 4, nome: "PEÇAS DELTA", cnpj: "00.111.222/0001-04", telefone: "(61) 90000-2004", cidade: "Taguatinga-DF" },
  ],
  tecnicos: [
    { id: 1, nome: "MARCOS TÉCNICO", telefone: "(61) 90000-3001", comissao: 10 },
    { id: 2, nome: "PAULO TÉCNICO", telefone: "(61) 90000-3002", comissao: 10 },
    { id: 3, nome: "RENATA TÉCNICA", telefone: "(61) 90000-3003", comissao: 12 },
  ],
  motoboys: [
    { id: 1, nome: "JORGE MOTOBOY", telefone: "(61) 90000-4001", placa: "AAA-0001" },
    { id: 2, nome: "EDSON MOTOBOY", telefone: "(61) 90000-4002", placa: "AAA-0002" },
  ],
  servicos: [
    { id: 1, nome: "Troca de tela", preco: 450, custo: 220 },
    { id: 2, nome: "Troca de bateria", preco: 250, custo: 90 },
    { id: 3, nome: "Troca de conector de carga", preco: 180, custo: 50 },
    { id: 4, nome: "Reparo em placa", preco: 600, custo: 150 },
    { id: 5, nome: "Troca de câmera traseira", preco: 380, custo: 170 },
    { id: 6, nome: "Limpeza por oxidação", preco: 200, custo: 30 },
  ],
  bancos: [
    { id: 1, nome: "Banco do Comércio S.A.", agencia: "0001", conta: "12345-6", saldo: 18000 },
    { id: 2, nome: "Banco Digital S.A.", agencia: "0001", conta: "98765-4", saldo: 7000 },
    { id: 3, nome: "Caixa da loja", agencia: "-", conta: "-", saldo: 1000 },
  ],
};

/* =========================================================
   GERADOR — não precisa mexer daqui pra baixo
   ========================================================= */
function gerarBase() {
  // gerador de números aleatórios com semente (resultado sempre igual)
  let s = SEMENTE >>> 0;
  const rnd = () => { s += 0x6d2b79f5; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const pick = (a) => a[Math.floor(rnd() * a.length)];
  const between = (a, b) => a + Math.floor(rnd() * (b - a + 1));
  const p2 = (n) => String(n).padStart(2, "0");
  const addDias = (iso, d) => { const x = new Date(iso + "T12:00"); x.setDate(x.getDate() + d); return `${x.getFullYear()}-${p2(x.getMonth() + 1)}-${p2(x.getDate())}`; };
  const imei = () => "35" + Array.from({ length: 13 }, () => between(0, 9)).join("");
  const r2 = (n) => Math.round(n / 10) * 10; // valores redondos
  const inicioMesISO = (iso) => iso.slice(0, 8) + "01";

  const db = {
    empresas: EMPRESAS.map((e) => ({ ...e })),
    vendedores: VENDEDORES.map((v) => ({ ...v })),
    clientes: CLIENTES.map((c) => ({ ...c })),
    modelos: MODELOS.map((m) => ({ id: m.id, marca: m.marca, modelo: m.modelo, armazenamento: m.gbs.join(" / ") + " GB", preco: m.preco, custo: m.custo, categoria: "Smartphone" })),
    fornecedores: AUX.fornecedores.map((x) => ({ ...x })),
    tecnicos: AUX.tecnicos.map((x) => ({ ...x })),
    motoboys: AUX.motoboys.map((x) => ({ ...x })),
    servicos: AUX.servicos.map((x) => ({ ...x })),
    bancos: AUX.bancos.map((x) => ({ ...x })),
  };
  const simples = (lista, extra = {}) => lista.map((nome, i) => ({ id: i + 1, nome: String(nome), ativo: true, ...extra }));
  db.cores = simples(AUX.cores);
  db.estados = simples(AUX.estados);
  db.gbs = AUX.gbs.map((g, i) => ({ id: i + 1, nome: g + " GB", ativo: true }));
  db.marcas = simples(AUX.marcas);
  db.categorias = simples(AUX.categorias);
  db.subcategorias = AUX.subcategorias.map((n, i) => ({ id: i + 1, nome: n, categoria: i < 2 ? "Smartphone" : i < 6 ? "Acessório" : "Peça", ativo: true }));
  db.tiposProduto = simples(AUX.tiposProduto);
  db.formasPagamento = AUX.formasPagamento.map((n, i) => ({ id: i + 1, nome: n, taxa: [0, 0, 3.5, 1.5, 0][i], prazo: [0, 0, 30, 1, 30][i], ativo: true }));
  db.canais = simples(AUX.canais);
  db.tiposVenda = simples(AUX.tiposVenda);
  db.tiposEntrega = AUX.tiposEntrega.map((n, i) => ({ id: i + 1, nome: n, taxa: [0, 15, 30][i], ativo: true }));
  db.situacoesOS = AUX.situacoesOS.map((n, i) => ({ id: i + 1, nome: n, cor: ["#2196F3", "#9C27B0", "#FF9800", "#F44336", "#4CAF50", "#607D8B"][i], finaliza: i === 5 }));
  db.prioridadesOS = AUX.prioridades.map((n, i) => ({ id: i + 1, nome: n, dias: [7, 5, 3, 1][i] }));
  db.tiposOS = simples(AUX.tiposOS);

  // ----- estoque: aparelhos (com IMEI) e acessórios (com quantidade)
  db.estoque = [];
  let pid = 1;
  for (let i = 0; i < 220; i++) {
    const m = pick(MODELOS), est = rnd() < 0.55 ? "Novo" : pick(["Seminovo", "Seminovo", "Vitrine", "Recondicionado"]);
    const fator = est === "Novo" ? 1 : est === "Vitrine" ? 0.9 : 0.78;
    const gb = pick(m.gbs), extra = m.gbs.indexOf(gb) * 0.12;
    db.estoque.push({
      id: pid++, tipo: "Aparelho", modeloId: m.id, descricao: `${m.modelo} ${gb}GB`, marca: m.marca, gb: gb + " GB",
      cor: pick(AUX.cores), estado: est, imei: imei(), quantidade: 1,
      custo: Math.round(m.custo * fator * (1 + extra) / 50) * 50, preco: Math.round(m.preco * fator * (1 + extra) / 100) * 100,
      fornecedorId: between(1, 2), entrada: addDias(HOJE, -between(5, 90)), status: "Disponível", minimo: 0,
    });
  }
  ACESSORIOS.forEach((a) => db.estoque.push({
    id: pid++, tipo: "Acessório", modeloId: null, descricao: a.nome, marca: "Genérico", gb: "-", cor: "-", estado: "Novo", imei: "",
    quantidade: between(0, 40), custo: a.custo, preco: a.preco, fornecedorId: 3, entrada: addDias(HOJE, -between(5, 60)), status: "Disponível", minimo: 10,
  }));

  // ----- vendas (outubro e novembro até HOJE)
  db.vendas = [];
  let cod = 1001;
  const aparelhos = db.estoque.filter((e) => e.tipo === "Aparelho");
  for (let d = -55; d <= 0; d++) {
    const dia = addDias(HOJE, d);
    const n = d === 0 ? 4 : between(1, 5);
    for (let k = 0; k < n; k++) {
      const itens = [];
      const livres = aparelhos.filter((a) => a.status === "Disponível" && a.entrada <= dia);
      if (rnd() < 0.6 && livres.length) {
        const a = pick(livres); a.status = "Vendido";
        itens.push({ produtoId: a.id, descricao: `${a.descricao} ${a.cor} (${a.estado}) - IMEI ${a.imei}`, valor: a.preco, custo: a.custo, qtd: 1 });
      }
      if (!itens.length || rnd() < 0.5) {
        const ac = db.estoque.filter((e) => e.tipo === "Acessório")[between(0, ACESSORIOS.length - 1)];
        itens.push({ produtoId: ac.id, descricao: ac.descricao, valor: ac.preco, custo: ac.custo, qtd: 1 });
      }
      const bruto = itens.reduce((s, i) => s + i.valor * i.qtd, 0);
      const desconto = rnd() < 0.3 && bruto >= 500 ? Math.min(Math.round((bruto * 0.1) / 50) * 50, pick([50, 100, 150, 200])) : 0;
      db.vendas.push({
        cod: cod++, data: `${dia}T${p2(between(9, 19))}:${p2(between(0, 59))}`,
        vendedorId: between(1, VENDEDORES.length), clienteId: rnd() < 0.2 ? 1 : between(2, CLIENTES.length), itens, desconto,
        forma: pick(AUX.formasPagamento), canal: pick(AUX.canais), tipoVenda: rnd() < 0.15 ? "Upgrade (troca)" : rnd() < 0.1 ? "Atacado" : "Varejo",
        entrega: rnd() < 0.7 ? "Retirada na loja" : pick(["Motoboy", "Correios"]), status: "Concluída", garantiaDias: aparelhos.some((a) => a.id === itens[0].produtoId) ? 90 : 30,
      });
    }
  }

  // ----- ordens de serviço
  const defeitos = ["Tela quebrada", "Não carrega", "Bateria viciada", "Câmera embaçada", "Caiu na água", "Não liga", "Alto-falante baixo"];
  db.os = [];
  for (let i = 0; i < 22; i++) {
    const ab = addDias(HOJE, -between(0, 40)), sv = pick(AUX.servicos), sit = pick(AUX.situacoesOS);
    db.os.push({
      cod: 501 + i, abertura: ab, previsao: addDias(ab, between(2, 10)), clienteId: between(2, CLIENTES.length), tecnicoId: between(1, 3),
      aparelho: pick(MODELOS).modelo, defeito: pick(defeitos), servicoId: sv.id, valor: sv.preco, custo: sv.custo,
      situacao: sit, prioridade: pick(AUX.prioridades), tipo: pick(AUX.tiposOS),
    });
  }

  // ----- financeiro
  const despesasBase = [["Aluguel da loja", "Ocupação", 3500], ["Energia elétrica", "Utilidades", 480], ["Internet", "Utilidades", 150], ["Salários", "Pessoal", 9800], ["Contador", "Serviços", 650], ["Sistema de gestão", "Serviços", 199], ["Marketing Instagram", "Marketing", 600], ["Compra de acessórios", "Fornecedores", 2100]];
  db.despesas = []; let fid = 1;
  ["2026-10", "2026-11", "2026-12", "2027-01"].forEach((mes) => despesasBase.forEach(([desc, cat, v]) => {
    const venc = `${mes}-${p2(between(5, 25))}`;
    db.despesas.push({ id: fid++, descricao: desc, categoria: cat, valor: Math.round((v * (0.9 + rnd() * 0.2)) / 50) * 50, vencimento: venc, pago: venc < HOJE, contaId: 1, fornecedor: cat === "Fornecedores" ? "ACESSÓRIOS GAMA" : "" });
  }));
  db.receitas = db.vendas.map((v, i) => ({ id: i + 1, descricao: `Venda ${v.cod}`, categoria: "Vendas", valor: v.itens.reduce((s, x) => s + x.valor, 0) - v.desconto, vencimento: v.data.slice(0, 10), pago: true, forma: v.forma, contaId: v.forma === "Dinheiro" ? 3 : 1 }));
  db.os.filter((o) => o.situacao === "Entregue").forEach((o) => db.receitas.push({ id: db.receitas.length + 1, descricao: `OS ${o.cod}`, categoria: "Serviços", valor: o.valor, vencimento: o.previsao, pago: true, forma: "Pix", contaId: 1 }));

  db.caixas = [];
  for (let d = -9; d <= 0; d++) {
    const dia = addDias(HOJE, d), vd = db.vendas.filter((v) => v.data.startsWith(dia) && v.forma === "Dinheiro");
    const ent = vd.reduce((s, v) => s + v.itens.reduce((a, x) => a + x.valor, 0) - v.desconto, 0);
    db.caixas.push({ id: 10 + d + 10, data: dia, operador: pick(VENDEDORES).nome, inicial: 200, entradas: r2(ent), sangrias: d % 3 === 0 ? 300 : 0, status: d === 0 ? "Aberto" : "Fechado" });
  }

  // ----- fiscal
  db.nfe = db.vendas.filter((v, i) => i % 2 === 0).map((v, i) => ({
    id: i + 1, numero: 1200 + i, serie: 1, modelo: "NFC-e", vendaCod: v.cod, clienteId: v.clienteId, emissao: v.data.slice(0, 10),
    valor: v.itens.reduce((s, x) => s + x.valor, 0) - v.desconto, status: i % 17 === 5 ? "Cancelada" : "Autorizada", chave: "5326" + String(100000000 + i * 7919).padStart(40, "0").slice(-40),
  }));
  db.nfEntrada = db.estoque.filter((e, i) => e.tipo === "Aparelho" && i % 9 === 0).map((e, i) => ({ id: i + 1, numero: 8800 + i, fornecedorId: e.fornecedorId, emissao: e.entrada, valor: r2(e.custo), status: "Escriturada" }));

  // ----- demais listas com poucos registros
  const ids = (arr) => arr.map((o, i) => ({ id: i + 1, ...o }));
  db.orcamentos = ids([0, 1, 2, 3, 4, 5].map((i) => { const m = MODELOS[i * 3]; return { clienteId: 2 + i, vendedorId: 1 + (i % 5), data: addDias(HOJE, -i * 3), descricao: m.modelo + " " + m.gbs[0] + "GB", valor: m.preco, validade: addDias(HOJE, 7 - i * 3), status: i < 2 ? "Aberto" : i < 4 ? "Convertido em venda" : "Expirado" }; }));
  db.seguros = ids(db.vendas.filter((v, i) => i % 9 === 0 && v.garantiaDias === 90).map((v) => ({ vendaCod: v.cod, clienteId: v.clienteId, aparelho: v.itens[0].descricao.split(" - ")[0], plano: pick(["Roubo e furto", "Quebra acidental", "Completo"]), valor: pick([20, 30, 40]), inicio: v.data.slice(0, 10), status: "Ativo" })));
  db.delivery = ids(db.vendas.filter((v) => v.entrega === "Motoboy").slice(-10).map((v) => ({ vendaCod: v.cod, clienteId: v.clienteId, motoboyId: between(1, 2), endereco: "Quadra " + between(1, 30) + ", Casa " + between(1, 40), data: v.data.slice(0, 10), taxa: 15, status: v.data.slice(0, 10) === HOJE ? "Em rota" : "Entregue" })));
  db.metas = ids([addDias(inicioMesISO(HOJE), -1).slice(0, 7), HOJE.slice(0, 7)].flatMap((mes) => VENDEDORES.map((v) => ({ vendedorId: v.id, mes, valor: v.meta, tipo: "Faturamento" }))));
  db.maquininhas = ids([{ nome: "POS Balcão 1", adquirente: "Adquirente A", serial: "SN-0001", ativa: true }, { nome: "POS Balcão 2", adquirente: "Adquirente B", serial: "SN-0002", ativa: true }]);
  db.pagamentosPos = ids(db.vendas.filter((v) => v.forma.startsWith("Cartão")).slice(-15).map((v) => ({ data: v.data, vendaCod: v.cod, maquininha: pick(["POS Balcão 1", "POS Balcão 2"]), forma: v.forma, valor: v.itens.reduce((s, x) => s + x.valor, 0) - v.desconto, status: "Aprovado" })));
  db.camposExtras = ids([{ nome: "Como conheceu a loja", modulo: "Clientes", tipo: "Lista" }, { nome: "Senha de desbloqueio", modulo: "Ordem de serviço", tipo: "Texto" }, { nome: "Acompanha caixa", modulo: "Estoque", tipo: "Sim/Não" }]);
  db.tagsPessoa = simples(["VIP", "Recorrente", "Indicação", "Atacado", "Inadimplente"]);
  db.tagsProduto = simples(["Lançamento", "Promoção", "Black Friday", "Últimas unidades"]);
  db.tagsOS = simples(["Garantia", "Retorno", "Cliente VIP"]);
  db.tagsFinanceiro = simples(["Fixa", "Variável", "Investimento"]);
  db.termos = ids([{ nome: "Termo de garantia - aparelhos", tipo: "Garantia", texto: "Garantia de 90 dias contra defeitos de fabricação..." }, { nome: "Termo de compra - seminovos", tipo: "Compra", texto: "O cliente declara ser o proprietário do aparelho..." }, { nome: "Termo de entrada de OS", tipo: "Entrada", texto: "A loja não se responsabiliza por dados..." }]);
  db.whatsapp = ids([{ nome: "Venda concluída", modulo: "Vendas", mensagem: "Olá {cliente}, obrigado pela compra!" }, { nome: "OS pronta", modulo: "Ordem de serviço", mensagem: "Olá {cliente}, seu aparelho está pronto." }, { nome: "Cobrança", modulo: "Financeiro", mensagem: "Olá {cliente}, sua parcela vence hoje." }]);
  db.creditos = ids(db.clientes.filter((c) => c.credito > 0).map((c) => ({ clienteId: c.id, data: addDias(HOJE, -between(1, 30)), tipo: "Entrada", valor: c.credito, motivo: "Devolução / troca" })));
  db.ordensCompra = ids([1, 2, 3, 4, 5].map((i) => ({ fornecedorId: 1 + (i % 4), data: addDias(HOJE, -i * 6), itens: `${between(2, 8)} aparelhos`, valor: between(5, 30) * 1000, status: i === 1 ? "Aguardando entrega" : "Recebida" })));
  db.movEstoque = ids(db.estoque.slice(0, 25).map((e) => ({ data: e.entrada, produtoId: e.id, tipo: "Entrada", quantidade: e.quantidade || 1, motivo: "Compra de fornecedor" })));
  db.etiquetas = ids(db.estoque.slice(0, 8).map((e) => ({ produtoId: e.id, data: e.entrada, modelo: "Etiqueta 50x30", copias: 1 })));
  db.certificados = ids(aparelhos.slice(0, 10).map((a) => ({ produtoId: a.id, imei: a.imei, data: a.entrada, resultado: pick(["Regular", "Regular", "Regular", "Bloqueado"]) })));
  db.disponibilidade = simples(["Disponível", "Reservado", "Em trânsito", "Em assistência"]);
  db.modelosEtiqueta = ids([{ nome: "Etiqueta 50x30", largura: 50, altura: 30 }, { nome: "Etiqueta 40x25", largura: 40, altura: 25 }]);
  db.logsProduto = ids(db.estoque.slice(0, 15).map((e) => ({ data: e.entrada, produtoId: e.id, usuario: "ADMINISTRADOR", acao: "Cadastro" })));
  db.pecas = ids([["Tela iPhone 11", 8, 180], ["Tela iPhone 12", 5, 260], ["Bateria iPhone 11", 12, 60], ["Bateria Galaxy A15", 6, 45], ["Conector de carga USB-C", 20, 15], ["Câmera traseira iPhone 13", 3, 170], ["Tela Redmi Note 13", 4, 190]].map(([nome, qtd, custo]) => ({ nome, quantidade: qtd, minimo: 5, custo, fornecedorId: 4 })));
  db.checklists = ids([{ nome: "Checklist de entrada", itens: "Liga? Tela ok? Câmera ok? Wi-Fi ok? Face ID ok?" }, { nome: "Checklist de saída", itens: "Testado? Limpo? Película aplicada?" }]);
  db.catFinanceiro = ids([["Vendas", "Receita"], ["Serviços", "Receita"], ["Ocupação", "Despesa"], ["Utilidades", "Despesa"], ["Pessoal", "Despesa"], ["Serviços", "Despesa"], ["Marketing", "Despesa"], ["Fornecedores", "Despesa"]].map(([nome, tipo]) => ({ nome, tipo })));
  db.planoContas = ids([["1", "Receitas operacionais"], ["1.1", "Venda de aparelhos"], ["1.2", "Venda de acessórios"], ["1.3", "Serviços de assistência"], ["2", "Custos"], ["2.1", "Custo de mercadoria vendida"], ["3", "Despesas operacionais"], ["3.1", "Despesas administrativas"], ["3.2", "Despesas com pessoal"], ["3.3", "Marketing"]].map(([codigo, nome]) => ({ codigo, nome })));
  db.dfe = ids(db.nfEntrada.slice(0, 5).map((n) => ({ numero: n.numero, fornecedorId: n.fornecedorId, emissao: n.emissao, valor: n.valor, situacao: "Ciência da operação" })));
  db.tef = ids(db.pagamentosPos.slice(0, 8).map((p) => ({ data: p.data, vendaCod: p.vendaCod, bandeira: pick(["Visa", "Mastercard", "Elo"]), valor: p.valor, nsu: String(between(100000, 999999)), status: "Aprovada" })));
  db.aliquotas = ids(["DF", "GO", "SP", "MG", "RJ"].map((uf) => ({ uf, icms: uf === "DF" ? 20 : uf === "SP" ? 18 : uf === "RJ" ? 22 : 19, fcp: uf === "RJ" ? 2 : 0 })));
  db.tributacoes = ids([{ nome: "Aparelhos novos", ncm: "8517.13.00", cfop: "5102", csosn: "102" }, { nome: "Aparelhos usados", ncm: "8517.13.00", cfop: "5115", csosn: "102" }, { nome: "Acessórios", ncm: "8544.42.00", cfop: "5102", csosn: "102" }]);
  db.naturezas = ids([{ nome: "Venda de mercadoria", cfop: "5102" }, { nome: "Devolução de venda", cfop: "1202" }, { nome: "Remessa para conserto", cfop: "5915" }]);
  db.transportadores = ids([{ nome: "TRANSPORTES RÁPIDO", cnpj: "00.333.444/0001-01", cidade: "Brasília-DF" }, { nome: "ENTREGAS EXPRESSO", cnpj: "00.333.444/0001-02", cidade: "Goiânia-GO" }]);
  db.nps = ids(db.clientes.slice(1, 31).map((c) => ({ clienteId: c.id, data: addDias(HOJE, -between(1, 50)), nota: pick([10, 10, 9, 9, 8, 7, 6, 10, 9, 5]), comentario: pick(["Ótimo atendimento", "Preço bom", "Demorou um pouco", "Voltarei com certeza", ""]) })));
  db.sangrias = ids(db.caixas.filter((c) => c.sangrias).map((c) => ({ data: c.data, tipo: "Sangria", valor: c.sangrias, operador: c.operador, motivo: "Depósito bancário" })).concat([{ data: addDias(HOJE, -2), tipo: "Suprimento", valor: 200, operador: "ANA LIMA", motivo: "Troco" }]));
  db.blue = ids(db.clientes.slice(1, 16).map((c, i) => ({ clienteId: c.id, campanha: pick(["Upgrade de aparelho", "Aniversário", "Pós-venda 30 dias"]), canal: "WhatsApp", status: i < 3 ? "Enviada" : "Agendada", data: addDias(HOJE, i - 2) })));
  db.assinaturas = ids(db.vendas.slice(-6).map((v) => ({ documento: `Termo de garantia - venda ${v.cod}`, clienteId: v.clienteId, data: v.data.slice(0, 10), status: pick(["Assinado", "Pendente"]) })));
  db.arquivos = ids([{ nome: "contrato_aluguel.pdf", tamanho: "1,2 MB", data: "2026-01-10" }, { nome: "logo_loja.png", tamanho: "240 KB", data: "2026-03-02" }, { nome: "tabela_precos_novembro.xlsx", tamanho: "80 KB", data: "2026-11-01" }]);
  db.catalogo = ids(db.modelos.map((m) => ({ modeloId: m.id, preco: m.preco, publicado: m.id % 4 !== 0, destaque: m.id % 5 === 0 })));
  db.usuarios = ids(VENDEDORES.map((v) => ({ nome: v.nome, email: v.email, perfil: "Vendedor", ativo: true })).concat([{ nome: "ADMINISTRADOR", email: "admin@orbitacelulares.com.br", perfil: "Administrador", ativo: true }, { nome: "MARCOS TÉCNICO", email: "marcos@orbitacelulares.com.br", perfil: "Técnico", ativo: true }]));
  db.faturas = ids(["2026-08", "2026-09", "2026-10", "2026-11", "2026-12"].map((m, i) => ({ referencia: m, valor: 200, vencimento: m + "-10", status: i < 4 ? "Paga" : "Em aberto" })));
  db.auditoria = ids(db.vendas.slice(-12).map((v) => ({ data: v.data, usuario: VENDEDORES[v.vendedorId - 1].nome, acao: "Cadastrou venda", registro: "Venda " + v.cod })));
  db.logsAcesso = ids(Array.from({ length: 12 }, (_, i) => ({ data: addDias(HOJE, -i) + "T08:" + p2(between(0, 59)), usuario: pick(VENDEDORES).nome, ip: "192.168.0." + between(2, 60), navegador: pick(["Chrome", "Edge", "Safari (iPhone)"]) })));
  db.tiposNotificacao = ids([{ nome: "Estoque abaixo do mínimo", canal: "Sistema", ativo: true }, { nome: "OS com previsão vencida", canal: "Sistema", ativo: true }, { nome: "Conta a pagar vencendo", canal: "E-mail", ativo: true }]);
  db.modelosDoc = ids([{ nome: "Recibo de venda", tipo: "Venda" }, { nome: "Comprovante de OS", tipo: "Ordem de serviço" }, { nome: "Termo de compra de usado", tipo: "Compra" }]);
  db.solicitacoes = ids([{ titulo: "Relatório de vendas por cor", status: "Em análise", data: addDias(HOJE, -10) }, { titulo: "Atalho para imprimir etiqueta", status: "Concluída", data: addDias(HOJE, -40) }]);
  db.indicacoes = ids(db.clientes.slice(2, 14).map((c, i) => ({ indicadorId: c.id, indicado: "INDICADO " + (i + 1), data: addDias(HOJE, -i * 5), status: i % 2 ? "Comprou" : "Contato feito", bonus: i % 2 ? 50 : 0 })));
  db.precosDia = ids(MODELOS.map((m) => ({ modeloId: m.id, novo: m.preco, seminovo: Math.round((m.preco * 0.78) / 100) * 100, compraUsado: Math.round((m.preco * 0.55) / 100) * 100 })));
  return db;
}

/* Atalhos da aba "Atalhos" da Tela Inicial (rota = página que abre) */
const ATALHOS = [
  { texto: "Nova Venda", icone: "fa-cart-plus", destaque: true, rota: "pdv" },
  { texto: "Clientes", icone: "fa-user", rota: "crud/clientes" },
  { texto: "Estoque", icone: "fa-box", rota: "crud/estoque" },
  { texto: "Ordem de Serviço", icone: "fa-hammer", rota: "crud/os" },
  { texto: "Dashboard de Alertas", icone: "fa-exclamation-circle", rota: "alertas" },
  { texto: "Itens abaixo do mínimo", icone: "fa-box", rota: "alertas", contador: "abaixoMinimo" },
  { texto: "Aniversariante(s)", icone: "fa-birthday-cake", destaque: true, rota: "rel/aniversario", contador: "aniversariantes" },
  { texto: "OS com previsão vencida", icone: "fa-tools", cor: "#F44336", rota: "kanban", contador: "osVencidas" },
  { texto: "Caixa", icone: "fa-wallet", rota: "crud/caixas" },
];

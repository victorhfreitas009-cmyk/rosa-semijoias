/* ==========================================================================
   Rosa Semijoias: dados da loja (usados pela vitrine e pelo painel admin)
   ========================================================================== */
"use strict";

/* Dados da loja. Confira a chave Pix antes de publicar o site. */
const LOJA = {
  nome: "Rosa Semijoias",
  email: "rosasemijoiasc6@gmail.com",
  pixChave: "5964571182",
  pixNome: "Rosa Semijoias",
  pixCidade: "Botucatu"
};

/* Chaves do armazenamento do navegador */
const CHAVES = {
  carrinho: "rosa.carrinho",
  consent: "rosa.consentimento",
  entrega: "rosa.entrega",
  ultima: "rosa.ultimaPeca"
};
const CHAVES_ADMIN = {
  conta: "rosa.admin.conta",
  sessao: "rosa.admin.sessao",
  rascunho: "rosa.admin.rascunho",
  tentativas: "rosa.admin.tentativas"
};
const VERSAO_CONSENT = "2026-11";

/* Tipos de peça */
const CATEGORIAS = [
  { id: "todos", nome: "Todas" },
  { id: "aneis", nome: "Anéis" },
  { id: "pulseiras", nome: "Pulseiras" },
  { id: "brincos", nome: "Brincos" },
  { id: "colares", nome: "Colares" },
  { id: "infantil", nome: "Infantil" }
];
const NOME_TIPO = { aneis: "Anel", pulseiras: "Pulseira", brincos: "Brinco", colares: "Colar", infantil: "Infantil" };

/* Peças e fotos. Preço e estoque também podem ser mudados pelo painel (admin.html).
   estoque: número de unidades. Se não existir, não há controle de estoque. */
const PRODUTOS = [
  {
    id: "p01",
    cat: "aneis",
    nome: "Anel Trevo Preto com Zircônias",
    preco: 129.90,
    desc: "Aro dourado com trevos pretos intercalados com pedras retangulares transparentes. Dá para usar sozinho ou junto de outros anéis finos.",
    fotos: [
      "assets/IMG_20261121_232456.jpg",
      "assets/IMG_20261121_232516.jpg"
    ]
  },
  {
    id: "p02",
    cat: "aneis",
    nome: "Anel Coração de Madrepérola",
    preco: 109.90,
    desc: "Anel prateado com um coração de madrepérola no centro, contornado por pedrinhas. Para quem prefere prata e gosta de um detalhe delicado.",
    fotos: [
      "assets/IMG_20261121_233147.jpg",
      "assets/IMG_20261121_233159.jpg"
    ]
  },
  {
    id: "p03",
    cat: "aneis",
    nome: "Anel Barra Prateado",
    preco: 99.90,
    desc: "Anel prateado de linha reta, com uma barra cravejada na frente. Discreto, combina com quase tudo.",
    fotos: [
      "assets/IMG_20261121_233212.jpg",
      "assets/IMG_20261121_233225.jpg"
    ]
  },
  {
    id: "p04",
    cat: "pulseiras",
    nome: "Bracelete Berloques Coração e Cristal",
    preco: 179.90,
    desc: "Bracelete dourado aberto, que se ajusta ao pulso, com três berloques: um coração liso, um coração de cristal e uma medalha.",
    fotos: [
      "assets/IMG_20261121_232222.jpg",
      "assets/IMG_20261121_232323.jpg",
      "assets/IMG_20261121_232350.jpg",
      "assets/IMG_20261121_232438.jpg"
    ]
  },
  {
    id: "p05",
    cat: "pulseiras",
    nome: "Bracelete Abelha e Coração",
    preco: 169.90,
    desc: "Bracelete dourado fino com berloques de coração, uma abelha cercada de pedrinhas e uma medalha lisa.",
    fotos: [
      "assets/IMG_20261121_233320.jpg"
    ]
  },
  {
    id: "p06",
    cat: "pulseiras",
    nome: "Pulseira de Malha com Berloques",
    preco: 189.90,
    desc: "Pulseira de malha dourada com fecho regulável e berloques de coração, medalhas e um símbolo da paz. Tem corrente extra para ajustar o tamanho.",
    fotos: [
      "assets/IMG_20261121_233332.jpg",
      "assets/IMG_20261121_234238.jpg",
      "assets/IMG_20261121_234249.jpg",
      "assets/IMG_20261121_234259.jpg",
      "assets/IMG_20261121_234309.jpg"
    ]
  },
  {
    id: "p07",
    cat: "pulseiras",
    nome: "Pulseira Chevron com Coração",
    preco: 154.90,
    desc: "Pulseira dourada de elos em V, com um coração de cristal no centro. Leve e confortável no pulso.",
    fotos: [
      "assets/IMG_20261121_232848.jpg",
      "assets/IMG_20261121_232902.jpg",
      "assets/IMG_20261121_232914.jpg",
      "assets/IMG_20261121_232928.jpg"
    ]
  },
  {
    id: "p08",
    cat: "pulseiras",
    nome: "Trio de Pulseiras Corações e Esferas",
    preco: 159.90,
    desc: "Três pulseiras finas douradas, com esferinhas e corações. Dá para usar juntas ou separadas.",
    fotos: [
      "assets/IMG_20261121_233053.jpg",
      "assets/IMG_20261121_233106.jpg"
    ]
  },
  {
    id: "p09",
    cat: "pulseiras",
    nome: "Pulseira Elos e Corações",
    preco: 119.90,
    desc: "Corrente dourada fininha com elos em formato de coração. Combina com relógio ou com outras pulseiras.",
    fotos: [
      "assets/IMG_20261121_233119.jpg",
      "assets/IMG_20261121_233135.jpg"
    ]
  },
  {
    id: "p10",
    cat: "pulseiras",
    nome: "Pulseira Corações Vazados",
    preco: 139.90,
    desc: "Pulseira dourada com corações vazados ligados em sequência e corrente de ajuste no fecho.",
    fotos: [
      "assets/IMG_20261121_233639.jpg",
      "assets/IMG_20261121_233648.jpg"
    ]
  },
  {
    id: "p11",
    cat: "pulseiras",
    nome: "Pulseira Esferas com Cristais",
    preco: 149.90,
    desc: "Corrente dourada com esferas e cristais engastados. Chama atenção sem pesar no pulso.",
    fotos: [
      "assets/IMG_20261121_233236.jpg",
      "assets/IMG_20261121_233251.jpg",
      "assets/IMG_20261121_233305.jpg"
    ]
  },
  {
    id: "p12",
    cat: "pulseiras",
    nome: "Pulseira Medalhão Rosa",
    preco: 129.90,
    desc: "Pulseira de corrente fina com um medalhão central em formato de rosa, a flor da nossa marca.",
    fotos: [
      "assets/IMG_20261121_233343.jpg",
      "assets/IMG_20261121_233354.jpg"
    ]
  },
  {
    id: "p13",
    cat: "pulseiras",
    nome: "Pulseira Fina Dourada",
    preco: 99.90,
    desc: "Pulseira de malha fina e lisa, com fecho de argola e corrente de ajuste. Boa para empilhar com outras.",
    fotos: [
      "assets/IMG_20261121_233949.jpg",
      "assets/IMG_20261121_233959.jpg"
    ]
  },
  {
    id: "p14",
    cat: "pulseiras",
    nome: "Pulseira Discos Dourados",
    preco: 124.90,
    desc: "Pulseira com pequenos discos dourados em sequência, que brilham a cada movimento do pulso.",
    fotos: [
      "assets/IMG_20261121_234204.jpg",
      "assets/IMG_20261121_234222.jpg"
    ]
  },
  {
    id: "p15",
    cat: "pulseiras",
    nome: "Pulseira Pérolas e Zircônias Pendentes",
    preco: 164.90,
    desc: "Pulseira dourada de linha ondulada com pérolas e pedrinhas penduradas, que balançam quando você mexe a mão.",
    fotos: [
      "assets/IMG_20261121_234359.jpg",
      "assets/IMG_20261121_234407.jpg",
      "assets/IMG_20261121_234417.jpg"
    ]
  },
  {
    id: "p16",
    cat: "brincos",
    nome: "Dupla Pérola e Coração Trançado",
    preco: 99.90,
    desc: "Dois pares: um de pérolas lisas e outro de corações dourados com textura trançada. Dá para alternar conforme o dia.",
    fotos: [
      "assets/IMG_20261121_232535.jpg",
      "assets/IMG_20261121_232554.jpg",
      "assets/IMG_20261121_232608.jpg"
    ]
  },
  {
    id: "p17",
    cat: "brincos",
    nome: "Kit Solitário e Ursinho",
    preco: 89.90,
    desc: "Dois pares: um solitário de zircônia e um ursinho dourado pequeno. Bom para compor mais de um furo.",
    fotos: [
      "assets/IMG_20261121_232621.jpg",
      "assets/IMG_20261121_232639.jpg",
      "assets/IMG_20261121_232653.jpg"
    ]
  },
  {
    id: "p18",
    cat: "brincos",
    nome: "Brinco Quadrado Vermelho",
    preco: 79.90,
    desc: "Brinco pequeno de pedra vermelha lapidada, com moldura dourada. Um ponto de cor discreto no rosto.",
    fotos: [
      "assets/IMG_20261121_232707.jpg",
      "assets/IMG_20261121_232723.jpg"
    ]
  },
  {
    id: "p19",
    cat: "brincos",
    nome: "Brinco Nó Dourado",
    preco: 84.90,
    desc: "Brinco dourado em formato de nó, com relevo marcado. Fica bonito sozinho, sem precisar de outro acessório.",
    fotos: [
      "assets/IMG_20261121_232816.jpg",
      "assets/IMG_20261121_232831.jpg"
    ]
  },
  {
    id: "p20",
    cat: "brincos",
    nome: "Kit Zircônia, Lábios e Moeda",
    preco: 129.90,
    desc: "Três pares: zircônia, lábios dourados e uma moeda com relevo. Dá para montar combinações diferentes na mesma orelha.",
    fotos: [
      "assets/IMG_20261121_233503.jpg",
      "assets/IMG_20261121_233513.jpg",
      "assets/IMG_20261121_233522.jpg",
      "assets/IMG_20261121_233532.jpg"
    ]
  },
  {
    id: "p21",
    cat: "brincos",
    nome: "Kit Zircônia e Coração de Madrepérola",
    preco: 109.90,
    desc: "Dois pares prateados: um de zircônia e outro de coração de madrepérola contornado por pedrinhas.",
    fotos: [
      "assets/IMG_20261121_233604.jpg",
      "assets/IMG_20261121_233613.jpg",
      "assets/IMG_20261121_233626.jpg"
    ]
  },
  {
    id: "p22",
    cat: "brincos",
    nome: "Kit Estrela, Zircônia e Caveira",
    preco: 119.90,
    desc: "Três pares: botão com estrela, zircônia e uma caveirinha dourada. Para quem gosta de misturar estilos.",
    fotos: [
      "assets/IMG_20261121_233657.jpg",
      "assets/IMG_20261121_233706.jpg",
      "assets/IMG_20261121_233714.jpg",
      "assets/IMG_20261121_233722.jpg"
    ]
  },
  {
    id: "p23",
    cat: "brincos",
    nome: "Brinco Coração Matelassê",
    preco: 94.90,
    desc: "Coração dourado com textura acolchoada, como um matelassê. Tem presença e é leve.",
    fotos: [
      "assets/IMG_20261121_233730.jpg",
      "assets/IMG_20261121_233739.jpg"
    ]
  },
  {
    id: "p24",
    cat: "brincos",
    nome: "Brinco Clave de Sol",
    preco: 74.90,
    desc: "Claves de sol prateadas. Um detalhe pequeno para quem gosta de música.",
    fotos: [
      "assets/IMG_20261121_233747.jpg",
      "assets/IMG_20261121_233755.jpg",
      "assets/IMG_20261121_234105.jpg",
      "assets/IMG_20261121_234115.jpg"
    ]
  },
  {
    id: "p25",
    cat: "brincos",
    nome: "Kit Zircônia e Cavalo-marinho",
    preco: 99.90,
    desc: "Um par de zircônia e um par de cavalos-marinhos dourados.",
    fotos: [
      "assets/IMG_20261121_233805.jpg",
      "assets/IMG_20261121_233815.jpg",
      "assets/IMG_20261121_233824.jpg"
    ]
  },
  {
    id: "p26",
    cat: "brincos",
    nome: "Kit Zircônia e Laço",
    preco: 94.90,
    desc: "Um par de zircônia e um par de lacinhos dourados.",
    fotos: [
      "assets/IMG_20261121_233834.jpg",
      "assets/IMG_20261121_233843.jpg",
      "assets/IMG_20261121_233855.jpg"
    ]
  },
  {
    id: "p27",
    cat: "brincos",
    nome: "Brinco Coração Vazado",
    preco: 89.90,
    desc: "Corações dourados só no contorno, leves e fáceis de usar todo dia. Vêm em dois pares.",
    fotos: [
      "assets/IMG_20261121_233907.jpg",
      "assets/IMG_20261121_233921.jpg"
    ]
  },
  {
    id: "p28",
    cat: "brincos",
    nome: "Brinco Abelhinha",
    preco: 69.90,
    desc: "Abelhinhas douradas pequenas, com as asas em relevo.",
    fotos: [
      "assets/IMG_20261121_233930.jpg",
      "assets/IMG_20261121_233941.jpg"
    ]
  },
  {
    id: "p29",
    cat: "brincos",
    nome: "Brinco Flor de Madrepérola",
    preco: 104.90,
    desc: "Flor de quatro pontas em madrepérola, com moldura prateada e um ponto de brilho no centro.",
    fotos: [
      "assets/IMG_20261121_234008.jpg",
      "assets/IMG_20261121_234030.jpg"
    ]
  },
  {
    id: "p30",
    cat: "brincos",
    nome: "Kit Zircônia e Clave de Sol",
    preco: 99.90,
    desc: "Um par de zircônia e um par de claves de sol prateadas.",
    fotos: [
      "assets/IMG_20261121_234044.jpg",
      "assets/IMG_20261121_234126.jpg"
    ]
  },
  {
    id: "p31",
    cat: "brincos",
    nome: "Brinco Zircônia Cristal",
    preco: 79.90,
    desc: "Brinco redondo de zircônia grande, que pega a luz de qualquer lado. Bom para quem quer um brilho só.",
    fotos: [
      "assets/IMG_20261121_234054.jpg",
      "assets/IMG_20261121_234523.jpg",
      "assets/IMG_20261121_234531.jpg",
      "assets/IMG_20261121_234540.jpg",
      "assets/IMG_20261121_234548.jpg"
    ]
  },
  {
    id: "p32",
    cat: "brincos",
    nome: "Kit Zircônia e Diamante",
    preco: 99.90,
    desc: "Um par de zircônia e um par de diamantes vazados, prateados.",
    fotos: [
      "assets/IMG_20261121_234135.jpg",
      "assets/IMG_20261121_234145.jpg",
      "assets/IMG_20261121_234154.jpg"
    ]
  },
  {
    id: "p33",
    cat: "brincos",
    nome: "Brinco Coruja",
    preco: 69.90,
    desc: "Corujinhas douradas com os olhos marcados. Um brinco divertido para o dia a dia.",
    fotos: [
      "assets/IMG_20261121_234320.jpg",
      "assets/IMG_20261121_234330.jpg"
    ]
  },
  {
    id: "p34",
    cat: "brincos",
    nome: "Brinco Coelhinho",
    preco: 64.90,
    desc: "Coelhinhos dourados de orelhas compridas, pequenos e leves.",
    fotos: [
      "assets/IMG_20261121_234340.jpg",
      "assets/IMG_20261121_234351.jpg"
    ]
  },
  {
    id: "p35",
    cat: "brincos",
    nome: "Brinco Coração Gomos",
    preco: 114.90,
    desc: "Coração dourado grande, com gomos em relevo. É o brinco que chama atenção para o rosto.",
    fotos: [
      "assets/IMG_20261121_234425.jpg",
      "assets/IMG_20261121_234435.jpg"
    ]
  },
  {
    id: "p36",
    cat: "brincos",
    nome: "Brinco Cavalo-marinho",
    preco: 69.90,
    desc: "Cavalos-marinhos dourados com a cauda enrolada. Delicados e leves.",
    fotos: [
      "assets/IMG_20261121_234445.jpg",
      "assets/IMG_20261121_234455.jpg"
    ]
  },
  {
    id: "p37",
    cat: "brincos",
    nome: "Kit Zircônia e Moeda",
    preco: 94.90,
    desc: "Um par de zircônia e um par de moedas douradas com relevo.",
    fotos: [
      "assets/IMG_20261121_234504.jpg",
      "assets/IMG_20261121_234515.jpg"
    ]
  },
  {
    id: "p38",
    cat: "infantil",
    nome: "Kit Avião e Ossinho",
    preco: 84.90,
    desc: "Dois pares dourados bem pequenos: aviõezinhos e ossinhos.",
    fotos: [
      "assets/IMG_20261121_232942.jpg",
      "assets/IMG_20261121_232954.jpg",
      "assets/IMG_20261121_233008.jpg"
    ]
  },
  {
    id: "p39",
    cat: "infantil",
    nome: "Brinco Unicórnio",
    preco: 74.90,
    desc: "Unicórnios dourados em miniatura, com a crina em relevo.",
    fotos: [
      "assets/IMG_20261121_233021.jpg",
      "assets/IMG_20261121_233035.jpg"
    ]
  },
  {
    id: "p40",
    cat: "infantil",
    nome: "Kit Ossinho, Gatinho e Cachorrinho",
    preco: 114.90,
    desc: "Três pares dourados: ossinho, gatinho e cachorrinho. Para quem gosta de bicho.",
    fotos: [
      "assets/IMG_20261121_233404.jpg",
      "assets/IMG_20261121_233421.jpg",
      "assets/IMG_20261121_233432.jpg",
      "assets/IMG_20261121_233452.jpg"
    ]
  },
  {
    id: "p41",
    cat: "infantil",
    nome: "Brinco Ursinho",
    preco: 69.90,
    desc: "Ursinhos dourados em relevo, com carinha simpática.",
    fotos: [
      "assets/IMG_20261121_233544.jpg",
      "assets/IMG_20261121_233554.jpg"
    ]
  },
  {
    id: "p42",
    cat: "colares",
    nome: "Colar Gotas Azuis",
    preco: 189.90,
    desc: "Dois fios dourados: um com pequenas pedras azuis penduradas e outro mais fino, com bolinhas. Podem ser usados juntos ou separados.",
    fotos: [
      "assets/IMG_20261121_234600.jpg",
      "assets/IMG_20261121_234607.jpg",
      "assets/IMG_20261121_234616.jpg",
      "assets/IMG_20261121_234635.jpg",
      "assets/IMG_20261121_234735.jpg",
      "assets/IMG_20261121_234745.jpg",
      "assets/IMG_20261121_234754.jpg"
    ]
  },
  {
    id: "p43",
    cat: "colares",
    nome: "Colar Pérolas com Pingente",
    preco: 199.90,
    desc: "Gargantilha de pérolas junto de uma corrente longa, com um pingente de pedras em tons de azul que desce em fileira.",
    fotos: [
      "assets/IMG_20261121_234808.jpg",
      "assets/IMG_20261121_234819.jpg",
      "assets/IMG_20261121_234828.jpg",
      "assets/IMG_20261121_234838.jpg",
      "assets/IMG_20261121_234848.jpg",
      "assets/IMG_20261121_234911.jpg",
      "assets/IMG_20261121_234924.jpg",
      "assets/IMG_20261121_234937.jpg"
    ]
  },
  {
    id: "p44",
    cat: "colares",
    nome: "Colar Pérolas e Corrente Longa",
    preco: 179.90,
    desc: "Gargantilha de pérolas com pontos pretos e uma corrente dourada longa e lisa para usar por baixo.",
    fotos: [
      "assets/IMG_20261121_234948.jpg",
      "assets/IMG_20261121_234957.jpg",
      "assets/IMG_20261121_235010.jpg",
      "assets/IMG_20261121_235020.jpg",
      "assets/IMG_20261121_235041.jpg",
      "assets/IMG_20261121_235051.jpg"
    ]
  },
  {
    id: "p45",
    cat: "colares",
    nome: "Colar AMOR",
    preco: 169.90,
    desc: "Corrente dourada de elos largos com a palavra AMOR em letras unidas.",
    fotos: [
      "assets/IMG_20261121_235102.jpg",
      "assets/IMG_20261121_235114.jpg",
      "assets/IMG_20261121_235152.jpg",
      "assets/IMG_20261121_235203.jpg",
      "assets/IMG_20261121_235213.jpg",
      "assets/IMG_20261121_235228.jpg",
      "assets/IMG_20261121_235239.jpg",
      "assets/IMG_20261121_235252.jpg"
    ]
  },
  {
    id: "p46",
    cat: "colares",
    nome: "Colar Corações Coloridos",
    preco: 184.90,
    desc: "Corrente dourada com corações lisos e pedras coloridas penduradas entre eles.",
    fotos: [
      "assets/IMG_20261121_235304.jpg",
      "assets/IMG_20261121_235315.jpg",
      "assets/IMG_20261121_235326.jpg",
      "assets/IMG_20261121_235338.jpg",
      "assets/IMG_20261121_235351.jpg",
      "assets/IMG_20261121_235402.jpg",
      "assets/IMG_20261121_235413.jpg",
      "assets/IMG_20261121_235421.jpg",
      "assets/IMG_20261121_235430.jpg"
    ]
  },
  {
    id: "p47",
    cat: "colares",
    nome: "Colar Duplo Olho Grego",
    preco: 194.90,
    desc: "Dois fios dourados de elos compridos, um deles com olhos gregos azuis. Dá volume ao decote.",
    fotos: [
      "assets/IMG_20261121_235458.jpg",
      "assets/IMG_20261121_235505.jpg",
      "assets/IMG_20261121_235516.jpg",
      "assets/IMG_20261121_235524.jpg",
      "assets/IMG_20261121_235533.jpg",
      "assets/IMG_20261121_235544.jpg"
    ]
  },
  {
    id: "p48",
    cat: "colares",
    nome: "Colar Olho Grego",
    preco: 139.90,
    desc: "Corrente dourada fina com um único olho grego azul no centro.",
    fotos: [
      "assets/IMG_20261121_235555.jpg",
      "assets/IMG_20261121_235602.jpg",
      "assets/IMG_20261121_235615.jpg",
      "assets/IMG_20261121_235625.jpg",
      "assets/IMG_20261121_235636.jpg",
      "assets/IMG_20261121_235654.jpg",
      "assets/IMG_20261121_235719.jpg",
      "assets/IMG_20261121_235731.jpg",
      "assets/IMG_20261121_235743.jpg"
    ]
  },
  {
    id: "p49",
    cat: "colares",
    nome: "Colar Pedras Vermelhas e Pérolas",
    preco: 204.90,
    desc: "Colar dourado com fios de pedras vermelhas e pérolas pendentes. Vai bem com roupa escura.",
    fotos: [
      "assets/IMG_20261121_235754.jpg",
      "assets/IMG_20261121_235804.jpg",
      "assets/IMG_20261121_235826.jpg"
    ]
  },
];

/* Cópia original, usada pelo painel para saber o que foi alterado */
const BASE = JSON.parse(JSON.stringify(PRODUTOS));

/* ==========================================================================
   Catálogo editável (catalogo.json): preço, estoque, textos, fotos e itens novos
   ========================================================================== */
const FOTO_VALIDA = /^assets\/[\w\-./]+\.(jpe?g|png|webp)$/i;

function restaurarBase() {
  PRODUTOS.length = 0;
  BASE.forEach((p) => PRODUTOS.push(JSON.parse(JSON.stringify(p))));
}

function aplicarCampos(p, d) {
  if (typeof d.nome === "string" && d.nome.trim()) p.nome = d.nome.trim().slice(0, 90);
  if (typeof d.desc === "string") p.desc = d.desc.trim().slice(0, 600);
  if (typeof d.cat === "string" && NOME_TIPO[d.cat]) p.cat = d.cat;
  if (typeof d.preco === "number" && isFinite(d.preco) && d.preco >= 0) p.preco = Math.round(d.preco * 100) / 100;
  if (d.estoque === null) delete p.estoque;
  else if (typeof d.estoque === "number" && d.estoque >= 0) p.estoque = Math.floor(d.estoque);
  if (typeof d.ativo === "boolean") p.ativo = d.ativo;
  if (Array.isArray(d.fotos)) {
    const f = d.fotos.filter((x) => typeof x === "string" && FOTO_VALIDA.test(x));
    if (f.length) p.fotos = f;
  }
}

function aplicarCatalogo(c) {
  if (!c || typeof c !== "object") return;
  const itens = c.itens && typeof c.itens === "object" ? c.itens : {};
  Object.keys(itens).forEach((id) => {
    const p = PRODUTOS.find((x) => x.id === id);
    if (p && itens[id] && typeof itens[id] === "object") aplicarCampos(p, itens[id]);
  });
  (Array.isArray(c.novos) ? c.novos : []).forEach((n) => {
    if (!n || typeof n.id !== "string" || !/^[\w-]{1,30}$/.test(n.id)) return;
    let p = PRODUTOS.find((x) => x.id === n.id);
    if (!p) { p = { id: n.id, cat: "brincos", nome: "Peça nova", preco: 0, desc: "", fotos: [] }; PRODUTOS.push(p); }
    aplicarCampos(p, n);
    if (!p.fotos.length) PRODUTOS.splice(PRODUTOS.indexOf(p), 1);
  });
}

/* Monta o catálogo só com o que mudou em relação ao código original */
function gerarCatalogo() {
  const itens = {}; const novos = [];
  PRODUTOS.forEach((p) => {
    const b = BASE.find((x) => x.id === p.id);
    if (!b) { novos.push(JSON.parse(JSON.stringify(p))); return; }
    const d = {};
    ["nome", "cat", "desc", "preco"].forEach((k) => { if (p[k] !== b[k]) d[k] = p[k]; });
    if ((p.estoque ?? null) !== (b.estoque ?? null)) d.estoque = p.estoque ?? null;
    if ((p.ativo !== false) !== (b.ativo !== false)) d.ativo = p.ativo !== false;
    if (JSON.stringify(p.fotos) !== JSON.stringify(b.fotos)) d.fotos = p.fotos;
    if (Object.keys(d).length) itens[p.id] = d;
  });
  return { versao: 1, atualizado: new Date().toISOString(), itens, novos };
}

async function carregarCatalogoPublicado() {
  try {
    const r = await fetch("catalogo.json", { cache: "no-store" });
    if (!r.ok) return null;
    return await r.json();
  } catch { return null; }
}

function estoqueDe(p) { return typeof p.estoque === "number" && p.estoque >= 0 ? p.estoque : Infinity; }

function sessaoAdminValida() {
  try {
    const s = JSON.parse(localStorage.getItem(CHAVES_ADMIN.sessao) || "null");
    return !!(s && s.exp > Date.now());
  } catch { return false; }
}

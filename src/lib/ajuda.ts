/**
 * Conteúdo da ajuda do painel: usado pela barra lateral de AJUDA e pelo tour guiado.
 * `alvo` = valor do atributo data-tour do elemento destacado no tour.
 */

export type ModuloAjuda = {
  alvo: string;
  titulo: string;
  resumo: string;
  dicas: string[];
  href?: string;
  /** só aparece para administradores */
  admin?: boolean;
};

export const MODULOS: ModuloAjuda[] = [
  {
    alvo: "/painel",
    titulo: "Painel (visão geral)",
    href: "/painel",
    resumo: "A tela inicial: números do site, últimas mensagens recebidas e atalhos para as tarefas mais comuns.",
    dicas: ["Os cartões do topo levam direto para cada área.", "Use os atalhos para criar um produto, um case ou editar a home em um clique."],
  },
  {
    alvo: "/painel/paginas",
    titulo: "Páginas e textos",
    href: "/painel/paginas",
    resumo: "Todos os textos, fotos e vídeos de cada página do site, organizados por página e por seção (home, sobre nós, rodapé, contato…).",
    dicas: [
      "Escolha a página, abra a seção e edite os campos: o que você vê no formulário é o que aparece no site.",
      "Listas (diferenciais, perguntas frequentes, logos) podem ganhar, perder e trocar itens de ordem.",
      "Em Contato ficam e-mail, telefones, WhatsApp, Instagram e o botão flutuante.",
      "Em Geral → Catálogo interativo você troca o link do catálogo que abre pelo menu.",
    ],
  },
  {
    alvo: "/painel/produtos",
    titulo: "Produtos",
    href: "/painel/produtos",
    resumo: "O catálogo: cada produto com fotos, descrição, especificações, acabamentos e categoria.",
    dicas: ["Produtos despublicados somem do site, mas continuam salvos aqui.", "A primeira foto é a capa que aparece no catálogo; marque Destaque para o produto aparecer primeiro."],
  },
  {
    alvo: "/painel/categorias",
    titulo: "Categorias",
    href: "/painel/categorias",
    resumo: "Os grupos do catálogo (cadeiras, mesas, estações…), usados como filtro na página Catálogo.",
    dicas: ["Crie a categoria antes de cadastrar os produtos dela."],
  },
  {
    alvo: "/painel/cases",
    titulo: "Cases",
    href: "/painel/cases",
    resumo: "Projetos entregues, com fotos e descrição. Aparecem na página Cases e nas galerias do site.",
    dicas: ["Associe o case a um segmento para ele aparecer no filtro certo."],
  },
  {
    alvo: "/painel/segmentos",
    titulo: "Segmentos",
    href: "/painel/segmentos",
    resumo: "Os mercados atendidos (escritórios, saúde, educação…). Formam o menu Soluções do site e os filtros de cases.",
    dicas: ["Cada segmento tem nome, resumo e imagem usados no menu."],
  },
  {
    alvo: "/painel/vagas",
    titulo: "Vagas",
    href: "/painel/vagas",
    resumo: "Oportunidades exibidas em Trabalhe conosco. Sem vagas publicadas, a página mostra o envio de currículo espontâneo.",
    dicas: ["Despublique a vaga quando ela for preenchida."],
  },
  {
    alvo: "/painel/midia",
    titulo: "Biblioteca de mídia",
    href: "/painel/midia",
    resumo: "Todas as imagens e vídeos enviados. Fotos são comprimidas automaticamente antes do envio.",
    dicas: ["Envie aqui e reaproveite a mesma imagem em várias páginas.", "Prefira fotos horizontais e bem iluminadas."],
  },
  {
    alvo: "/painel/leads",
    titulo: "Leads do popup",
    href: "/painel/leads",
    resumo: "Quem preencheu o popup de orçamento (nome, e-mail e WhatsApp). O número ao lado mostra os novos.",
    dicas: ["Mude o status conforme o atendimento: novo, em contato, convertido ou descartado.", "Exporte a lista em planilha quando precisar."],
  },
  {
    alvo: "/painel/mensagens",
    titulo: "Mensagens",
    href: "/painel/mensagens",
    resumo: "Contatos do formulário Fale conosco e currículos enviados em Trabalhe conosco.",
    dicas: ["Mensagens novas aparecem com destaque e contam no número do menu."],
  },
  {
    alvo: "/painel/paginas/popup",
    titulo: "Popup de orçamento",
    href: "/painel/paginas/popup",
    resumo: "A janela que oferece orçamento aos visitantes: textos, imagem, quando aparece e se fica ligada.",
    dicas: ["Os contatos captados caem em Leads do popup."],
  },
  {
    alvo: "/painel/usuarios",
    titulo: "Usuários e acessos",
    href: "/painel/usuarios",
    admin: true,
    resumo: "Quem pode entrar no painel. Administradores fazem tudo; editores cuidam do conteúdo, sem gerenciar usuários.",
    dicas: ["Crie um acesso para cada pessoa, em vez de compartilhar senha."],
  },
  {
    alvo: "/painel/conta",
    titulo: "Minha conta",
    href: "/painel/conta",
    resumo: "Seu nome, e-mail e troca de senha.",
    dicas: [],
  },
];

export type PassoTour = { alvo?: string; titulo: string; texto: string };

export function passosTour(admin: boolean): PassoTour[] {
  return [
    {
      titulo: "Bem-vindo ao painel da Mobiletto",
      texto: "Aqui você edita tudo o que aparece no site, sem precisar de programador. Em menos de um minuto mostramos onde fica cada coisa.",
    },
    {
      alvo: "publicar",
      titulo: "Salvar e publicar",
      texto: "Depois de editar, clique aqui: o que estiver aberto é salvo e o site no ar é atualizado na hora. Este botão aparece em todas as telas.",
    },
    ...MODULOS.filter((m) => admin || !m.admin).map((m) => ({ alvo: m.alvo, titulo: m.titulo, texto: m.resumo })),
    {
      alvo: "recolher",
      titulo: "Mais espaço na tela",
      texto: "Recolha o menu lateral para trabalhar com mais espaço. Os ícones continuam à mão.",
    },
    {
      alvo: "ajuda",
      titulo: "Ajuda sempre à mão",
      texto: "Ficou com dúvida? Clique em Ajuda para ver a explicação de cada módulo ou refazer este tour quando quiser.",
    },
  ];
}

// Schema e validação das configurações de projeto white label

export const PROJECT_SCHEMA = {
  // Identidade do projeto
  nome_do_projeto: { type: 'string', required: true },
  nome_exibido_na_arte: { type: 'string', required: true },
  assinatura_da_marca: { type: 'string', required: false, default: '' },

  // Identidade visual
  identidade_visual: {
    type: 'object',
    required: true,
    properties: {
      paleta_de_cores: {
        fundo_principal: { type: 'string', required: true },
        fundo_secundario: { type: 'string', required: true },
        texto_principal: { type: 'string', required: true },
        texto_secundario: { type: 'string', required: true },
        destaque: { type: 'string', required: true },
        destaque_secundario: { type: 'string', required: false },
        overlay: { type: 'string', required: false, default: 'rgba(0,0,0,0.6)' },
      },
      tipografia: {
        headline: { type: 'string', required: true },
        corpo: { type: 'string', required: true },
        peso_headline: { type: 'string', required: false, default: 'bold' },
        peso_corpo: { type: 'string', required: false, default: 'normal' },
      },
      logotipo: { type: 'string', required: false },
      posicao_do_logo: { type: 'string', required: false, default: 'top-left' },
      selo_editoria: { type: 'boolean', required: false, default: true },
    },
  },

  // Editorial
  tom_editorial: { type: 'string', required: false, default: 'informativo e direto' },
  categorias_editoriais: { type: 'array', required: false, default: ['blockchain', 'cripto', 'regulação', 'mercado', 'tecnologia'] },

  // Templates
  templates_disponiveis: { type: 'array', required: false, default: ['padrao'] },
  template_ativo: { type: 'string', required: false, default: 'padrao' },

  // Formato de saída
  formatos_saida: {
    type: 'array',
    required: false,
    default: [{ nome: 'feed', largura: 1080, altura: 1080 }],
  },
};

export const NEWS_DATA_SCHEMA = {
  titulo_principal: { type: 'string', required: true },
  subtitulo: { type: 'string', required: true },
  resumo_curto: { type: 'string', required: true },
  headline_curta: { type: 'string', required: true },
  categoria: { type: 'string', required: true },
  tema_principal: { type: 'string', required: true },
  palavras_chave: { type: 'array', required: true },
  data_publicacao: { type: 'string', required: true },
  relevancia_score: { type: 'number', required: true },
  nivel_prioridade: { type: 'string', required: true, enum: ['alta', 'media', 'baixa'] },
  quantidade_de_fontes: { type: 'number', required: true },
  lista_de_fontes: { type: 'array', required: true },
  url_fonte_principal: { type: 'string', required: true },
  urls_fontes_secundarias: { type: 'array', required: false, default: [] },
  players_citados: { type: 'array', required: false, default: [] },
  impacto_resumido: { type: 'string', required: true },
  observacoes_editoriais: { type: 'string', required: false, default: '' },
};

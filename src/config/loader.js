import { readFileSync, existsSync, readdirSync, statSync } from 'fs';
import { join } from 'path';
import { PROJECT_ROOT } from '../utils/paths.js';

const DEFAULTS = {
  nome_do_projeto: 'default',
  nome_exibido_na_arte: 'NEWS',
  assinatura_da_marca: '',
  identidade_visual: {
    paleta_de_cores: {
      fundo_principal: '#0a0a0a',
      fundo_secundario: '#1a1a2e',
      texto_principal: '#ffffff',
      texto_secundario: '#b0b0b0',
      destaque: '#00d4ff',
      destaque_secundario: '#7b2ff7',
      overlay: 'rgba(0,0,0,0.65)',
    },
    tipografia: {
      headline: 'Arial Black',
      corpo: 'Arial',
      peso_headline: 'bold',
      peso_corpo: 'normal',
    },
    logotipo: null,
    posicao_do_logo: 'top-left',
    selo_editoria: true,
  },
  tom_editorial: 'informativo e direto',
  categorias_editoriais: ['blockchain', 'cripto', 'regulação', 'mercado', 'tecnologia', 'DeFi', 'stablecoins'],
  templates_disponiveis: ['padrao'],
  template_ativo: 'padrao',
  formatos_saida: [
    { nome: 'feed', largura: 1080, altura: 1080 },
  ],
};

export function loadProjectConfig(projectName) {
  const configPath = join(PROJECT_ROOT, 'projects', projectName, 'config.json');

  if (!existsSync(configPath)) {
    throw new Error(`Projeto "${projectName}" não encontrado em ${configPath}`);
  }

  const raw = JSON.parse(readFileSync(configPath, 'utf-8'));
  return deepMerge(DEFAULTS, raw);
}

export function listProjects() {
  const projectsDir = join(PROJECT_ROOT, 'projects');
  return readdirSync(projectsDir)
    .filter(name => statSync(join(projectsDir, name)).isDirectory())
    .filter(name => existsSync(join(projectsDir, name, 'config.json')));
}

function deepMerge(target, source) {
  const result = { ...target };
  for (const key of Object.keys(source)) {
    if (source[key] && typeof source[key] === 'object' && !Array.isArray(source[key])) {
      result[key] = deepMerge(target[key] || {}, source[key]);
    } else {
      result[key] = source[key];
    }
  }
  return result;
}

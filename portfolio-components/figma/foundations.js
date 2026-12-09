/**
 * createSemanticTokens
 *
 * Creates a batch of Figma variables in the given collection, one per entry in
 * `tokenMap`. Supports raw values, variable alias references, code syntax, and
 * scopes. Returns a map of token name → Variable for use in subsequent steps.
 *
 * @param {VariableCollection} collection - The target variable collection.
 * @param {Record<string, string>} modeIds - Map of {modeName: modeId} from createVariableCollection.
 * @param {Array<{
 *   name: string,
 *   type: 'COLOR' | 'FLOAT' | 'STRING' | 'BOOLEAN' | 'TIMING' | 'EASING',
 *   values: Record<string, string | number | boolean | MotionEasing | {type: 'VARIABLE_ALIAS', id: string}>,
 *   scopes?: VariableScope[],
 *   codeSyntax?: {WEB?: string, ANDROID?: string, iOS?: string}
 * }>} tokenMap - Ordered list of token definitions.
 *   - `name`: Variable name using slash hierarchy (e.g. "color/bg/primary").
 *   - `type`: Figma variable type.
 *   - `values`: Map of {modeName: value}. Values can be raw (hex string for COLOR,
 *     number for FLOAT) or alias objects {type: 'VARIABLE_ALIAS', id: variableId}.
 *     For COLOR, raw values are accepted as hex strings ("#rrggbb" or "#rrggbbaa")
 *     and converted to {r, g, b, a} automatically.
 *   - `scopes`: Array of VariableScope strings. Omit to use [] (hidden/primitive).
 *   - `codeSyntax`: Platform code syntax strings. Omit to skip.
 * @returns {Promise<{variables: Record<string, Variable>}>}
 *   `variables` maps each token name to its created Variable object.
 */
async function createSemanticTokens(collection, modeIds, tokenMap) {
  const variables = {}

  for (const token of tokenMap) {
    // Create the variable
    const variable = figma.variables.createVariable(token.name, collection, token.type)

    // Set values for each mode
    for (const [modeName, rawValue] of Object.entries(token.values)) {
      const modeId = modeIds[modeName]
      if (!modeId) {
        throw new Error(
          `createSemanticTokens: mode "${modeName}" not found in modeIds for token "${token.name}". ` +
            `Available modes: ${Object.keys(modeIds).join(', ')}`,
        )
      }

      let value = rawValue

      // Convert hex strings to Figma RGBA for COLOR type
      if (token.type === 'COLOR' && typeof rawValue === 'string' && rawValue.startsWith('#')) {
        value = hexToFigmaColor(rawValue)
      }

      variable.setValueForMode(modeId, value)
    }

    // Set scopes (default: empty array = hidden from property pickers / primitives)
    variable.scopes = token.scopes || []

    // Set code syntax per platform
    if (token.codeSyntax) {
      if (token.codeSyntax.WEB) {
        variable.setVariableCodeSyntax('WEB', token.codeSyntax.WEB)
      }
      if (token.codeSyntax.ANDROID) {
        variable.setVariableCodeSyntax('ANDROID', token.codeSyntax.ANDROID)
      }
      if (token.codeSyntax.iOS) {
        variable.setVariableCodeSyntax('iOS', token.codeSyntax.iOS)
      }
    }

    variables[token.name] = variable
  }

  return { variables }
}

/**
 * Converts a hex color string to a Figma RGBA object.
 * Supports "#rgb", "#rrggbb", and "#rrggbbaa".
 *
 * @param {string} hex
 * @returns {{ r: number, g: number, b: number, a: number }}
 */
function hexToFigmaColor(hex) {
  let h = hex.replace('#', '')

  // Expand shorthand #rgb → #rrggbb
  if (h.length === 3) {
    h = h
      .split('')
      .map((c) => c + c)
      .join('')
  }

  const r = parseInt(h.substring(0, 2), 16) / 255
  const g = parseInt(h.substring(2, 4), 16) / 255
  const b = parseInt(h.substring(4, 6), 16) / 255
  const a = h.length === 8 ? parseInt(h.substring(6, 8), 16) / 255 : 1

  return { r, g, b, a }
}

const tokens={"light": {"background": "#f9f9f7", "surface": "#ffffff", "surface-low": "#f4f4f2", "surface-high": "#e8e8e6", "foreground": "#1a1c1b", "muted": "#5f5e5c", "border": "#c1c0be", "control-border": "#797877", "primary": "#b22200", "primary-hover": "#9a1d00", "primary-pressed": "#8c1900", "on-primary": "#ffffff", "primary-subtle": "#ffebe5", "secondary": "#242422", "secondary-hover": "#454543", "on-secondary": "#ffffff", "focus": "#b22200", "disabled": "#e2e3e1", "on-disabled": "#636260", "error": "#ba1a1a", "accent": "#ff3500"}, "dark": {"background": "#1a1c1b", "surface": "#242624", "surface-low": "#2f3130", "surface-high": "#3a3c3a", "foreground": "#f1f1ef", "muted": "#c8c6c3", "border": "#656762", "control-border": "#a3a39d", "primary": "#ffb4a4", "primary-hover": "#ffc9bd", "primary-pressed": "#e89c8c", "on-primary": "#3d0600", "primary-subtle": "#4c2118", "secondary": "#f1f1ef", "secondary-hover": "#dadad8", "on-secondary": "#242422", "focus": "#ffb4a4", "disabled": "#3a3c3a", "on-disabled": "#a3a39d", "error": "#ffb4ab", "accent": "#ff3500"}, "spacing": [8, 16, 24, 32, 40, 48, 64, 80, 96], "radii": {"sm": 4, "default": 8, "md": 12, "lg": 16, "xl": 24, "pill": 999}, "typography": {"display-hero": [64, 72, 700, -3], "display-hero-mobile": [40, 46, 700, -2.5], "headline-lg": [44, 52, 700, -2.5], "headline-lg-mobile": [32, 38, 700, -2], "headline-md": [32, 40, 600, -2], "headline-md-mobile": [24, 32, 600, -1.5], "headline-sm": [22, 28, 600, -1], "body-lg": [18, 28, 500, -0.5], "body-md": [15, 24, 500, 0], "body-sm": [13, 20, 500, 0.5], "label-md": [13, 16, 600, 2], "label-sm": [11, 14, 600, 4]}};
const page=await figma.getNodeByIdAsync('38:550');await figma.setCurrentPageAsync(page);
const existing=await figma.variables.getLocalVariableCollectionsAsync();
if(existing.some(c=>c.name==='Ivory / Light')) throw new Error('Ivory foundations exist; inspect ledger before retry');
const primitives=figma.variables.createVariableCollection('Ivory / Primitives');
const semantics=figma.variables.createVariableCollection('Ivory / Light');const darkCollection=figma.variables.createVariableCollection('Ivory / Dark');
const defs=[];const primitiveNames={};
for(const mode of ['light','dark']) for(const [key,value] of Object.entries(tokens[mode])){const name=mode+'/'+key;defs.push({name,type:'COLOR',values:{Base:value},scopes:[],codeSyntax:{WEB:'var(--ivory-'+mode+'-'+key+')'}});primitiveNames[name]=value;}
for(const value of tokens.spacing)defs.push({name:'space/'+value,type:'FLOAT',values:{Base:value},scopes:['GAP','WIDTH_HEIGHT'],codeSyntax:{WEB:'var(--space-'+value+')'}});
for(const [key,value]of Object.entries(tokens.radii))defs.push({name:'radius/'+key,type:'FLOAT',values:{Base:value},scopes:['CORNER_RADIUS'],codeSyntax:{WEB:'var(--radius-'+key+')'}});
const {variables:pv}=await createSemanticTokens(primitives,{Base:primitives.defaultModeId},defs);
const sv={};for(const [theme,collection] of [['light',semantics],['dark',darkCollection]]){const {variables:created}=await createSemanticTokens(collection,{Base:collection.defaultModeId},Object.keys(tokens.light).map(key=>({name:'color/'+key,type:'COLOR',values:{Base:{type:'VARIABLE_ALIAS',id:pv[theme+'/'+key].id}},scopes:['FRAME_FILL','SHAPE_FILL','TEXT_FILL','STROKE_COLOR'],codeSyntax:{WEB:'var(--'+key+')'}})));for(const [k,v]of Object.entries(created))sv[theme+'/'+k]=v;}
const styles={};for(const [key,[size,line,weight,tracking]] of Object.entries(tokens.typography)){const font={family:'Manrope',style:weight===700?'Bold':weight===600?'SemiBold':'Medium'};await figma.loadFontAsync(font);const st=figma.createTextStyle();st.name='Ivory/'+key;st.fontName=font;st.fontSize=size;st.lineHeight={unit:'PIXELS',value:line};st.letterSpacing={unit:'PERCENT',value:tracking};styles[key]=st.id;}
return {createdNodeIds:[],collections:{primitives:primitives.id,light:semantics.id,dark:darkCollection.id},modes:{Light:semantics.defaultModeId,Dark:darkCollection.defaultModeId},variables:Object.fromEntries([...Object.entries(pv),...Object.entries(sv)].map(([k,v])=>[k,v.id])),styles,counts:{variables:Object.keys(pv).length+Object.keys(sv).length,styles:Object.keys(styles).length}};

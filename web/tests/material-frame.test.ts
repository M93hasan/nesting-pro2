import {readFileSync} from 'node:fs';
import {expect,test} from 'vitest';

test('workspace keeps roll material dimensions visible before and after nesting',()=>{
  const source=readFileSync(new URL('../src/components/Workspace.tsx',import.meta.url),'utf8');
  expect(source).not.toContain('data-material-frame');
  expect(source).toContain('className="material-size-badge"');
  expect(source).toContain('const showGenişlik = validMaterialWidth;');
  expect(source).toContain('Rulo · genişlik');
});

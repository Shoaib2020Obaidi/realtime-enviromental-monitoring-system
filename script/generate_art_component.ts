
import fs from 'fs';
import path from 'path';

const sourcePath = 'attached_assets/Pasted--div-style-margin-right-112px-margin-bottom-200px-heigh_1767275155709.txt';
const destPath = 'client/src/components/CssArt.tsx';

try {
  const content = fs.readFileSync(sourcePath, 'utf8');
  
  // Extract the style attribute content using regex
  const styleMatch = content.match(/style="([^"]+)"/);
  
  if (styleMatch && styleMatch[1]) {
    const styleString = styleMatch[1];
    
    // Parse the style string into a React style object
    // This is a bit complex because the string contains mostly css rules separated by semicolons
    // But React style objects are camelCase.
    
    // Actually, since it's just one big style string, maybe we can just pass it as a string?
    // React doesn't like style strings. We need to convert it.
    
    const styleObj = {};
    const rules = styleString.split(';');
    
    rules.forEach(rule => {
      if (!rule.trim()) return;
      const [key, ...valueParts] = rule.split(':');
      if (!key || !valueParts.length) return;
      
      const value = valueParts.join(':').trim();
      const camelKey = key.trim().replace(/-([a-z])/g, (g) => g[1].toUpperCase());
      
      styleObj[camelKey] = value;
    });

    // Create the component content
    const componentContent = `
import React from 'react';

export const CssArt = () => {
  return (
    <div className="flex items-center justify-center p-8 overflow-hidden bg-black/50 rounded-lg border border-white/10 backdrop-blur-sm">
      <div style={${JSON.stringify(styleObj, null, 2)}} />
    </div>
  );
};

export default CssArt;
`;

    fs.writeFileSync(destPath, componentContent);
    console.log('Successfully generated CssArt.tsx');
  } else {
    console.error('Could not find style attribute in source file');
  }
} catch (error) {
  console.error('Error generating component:', error);
}

// ─────────────────────────────────────────────────────────
// Custom Vocabulary Helper for AWS Transcribe
// ─────────────────────────────────────────────────────────
// Simplified version to avoid initialization issues
// ─────────────────────────────────────────────────────────

// Common inventory terms that might be misrecognized
const INVENTORY_VOCABULARY = [
  // Materials
  'steel pipes', 'cement bags', 'rebar', 'plywood', 'drywall',
  'lumber', 'concrete', 'insulation', 'roofing', 'flooring',
  'fixtures', 'fasteners', 'adhesives', 'sealants', 'primers',
  
  // Actions
  'inventory', 'materials', 'quantity', 'minimum stock', 'low stock',
  'add material', 'delete material', 'update quantity', 'show summary',
  'list all', 'search for', 'how many', 'stock level',
  
  // Categories
  'construction', 'electrical', 'plumbing', 'hardware', 'tools',
  'safety equipment', 'finishing', 'structural', 'mechanical',
  
  // Numbers and units
  'fifty', 'hundred', 'thousand', 'pieces', 'units', 'boxes',
  'bags', 'rolls', 'sheets', 'meters', 'feet', 'inches',
];

// Simplified vocabulary management - no AWS calls during initialization
async function createInventoryVocabulary() {
  // Return null for now to avoid initialization errors
  // Custom vocabulary can be added later when AWS permissions are confirmed
  console.log('📝 Custom vocabulary disabled to avoid initialization errors');
  return null;
}

// Check vocabulary status
async function checkVocabularyStatus(vocabularyName) {
  return 'NOT_AVAILABLE';
}

module.exports = {
  createInventoryVocabulary,
  checkVocabularyStatus,
  INVENTORY_VOCABULARY,
};
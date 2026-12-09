import { expect } from 'chai';

describe('spacing errors', function() { // eslint-disable-line bpmn-io/spec-spacing
  it('should require padding at the start', function() {
    expect(1).to.eql(1);
  });

  it('should require two empty lines', function() { // eslint-disable-line bpmn-io/spec-spacing
    expect(1).to.eql(1);
  });



  it('should not allow three empty lines', function() { // eslint-disable-line bpmn-io/spec-spacing
    expect(1).to.eql(1);
  });

  // a comment does not count as an empty line
  it('should require two empty lines before comment', function() { // eslint-disable-line bpmn-io/spec-spacing
    expect(1).to.eql(1);
  });
}); // eslint-disable-line bpmn-io/spec-spacing
describe('spacing errors (top-level)', function() { // eslint-disable-line bpmn-io/spec-spacing

  it('should be padded', function() {
    expect(1).to.eql(1);
  });


}); // eslint-disable-line bpmn-io/spec-spacing

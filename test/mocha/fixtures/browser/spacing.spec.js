import { expect } from 'chai';

// valid: chained calls, modifiers, comments and nested helpers

describe('spacing', function() {

  // leading comment, part of the next block
  let value;

  beforeEach(function() {
    value = 1;
  }); // trailing comment, part of the previous block


  // comment before a block
  it('should handle comments', function() {
    expect(value).to.eql(1);
  });


  it.skip('should handle skip', function() {
    expect(value).to.eql(1);
  });


  it('should handle chained calls', function() {
    expect(value).to.eql(1);
  }).timeout(100);


  describe('with single child', function() {

    it('should work', function() {
      expect(value).to.eql(1);
    });

  });


  describe('empty');


  describe('with helpers', function() {

    [ 1, 2 ].forEach(function(n) {

      it('should handle ' + n, function() {
        expect(n).to.exist;
      });


      it('should handle ' + n + ' again', function() {
        expect(n).to.exist;
      });
    });

  });

});

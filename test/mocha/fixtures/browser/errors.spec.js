import { expect } from 'chai'; // expect can be imported explicitly

describe.only('calculate', function() { // eslint-disable-line mocha/no-exclusive-tests

  it.only('should sum up', function() { // eslint-disable-line mocha/no-exclusive-tests
    expect(1 + 2).to.eql(3);
  });

  it.only('should subtract', function() { // eslint-disable-line mocha/no-exclusive-tests
    expect(1 - 2).to.eql(-1);
  });

  it('should subtract'); // eslint-disable-line mocha/no-identical-title

});

describe('cleanup', function() {

  it('should use hooks instead of try-finally', function() {
    try { // eslint-disable-line no-restricted-syntax
      expect(1 + 2).to.eql(3);
    } finally {
      console.log('cleanup');
    }
  });

  it('should allow try-catch', function() {
    let error;

    try {
      throw new Error('foo');
    } catch (err) {
      error = err;
    }

    expect(error.message).to.eql('foo');
  });

  it('should allow try-finally in helpers', function() {
    withCleanup(function() {
      expect(1 + 2).to.eql(3);
    });
  });

  it('should ban finally inside of "inject"', inject(function(eventBus) {
    try { // eslint-disable-line no-restricted-syntax
      eventBus.fire('foo');
    } finally {
      console.log('cleanup');
    }
  }));

  it('should disallow try-finally in nested function', function() {

    // cleanup written within the test body is reported,
    // even if wrapped in a local helper
    function nestedWithCleanup(fn) {
      try { // eslint-disable-line no-restricted-syntax
        fn();
      } finally {
        console.log('cleanup');
      }
    }

    nestedWithCleanup(function() {
      expect(1 + 2).to.eql(3);
    });
  });

});

function withCleanup(fn) {
  try {
    fn();
  } finally {
    console.log('cleanup');
  }
}

// test helper, cf. bpmn-js / diagram-js
function inject(fn) {
  return function() {
    return fn({ fire() {} });
  };
}

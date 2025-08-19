// Simplified webgl-utils.js for testing script loading
(function(root, factory) {
  if (typeof define === 'function' && define.amd) {
    // AMD. Register as an anonymous module.
    define([], function() {
      return factory.call(root);
    });
  } else {
    // Browser globals or JSAR environment
    const globalRoot = (typeof window !== 'undefined') ? window : (typeof global !== 'undefined') ? global : root || {};
    globalRoot.webglUtils = factory.call(globalRoot);
  }
}((typeof window !== 'undefined') ? window : (typeof global !== 'undefined') ? global : this, function() {
  'use strict';

  console.log('webgl-utils.js is being loaded and executed');

  // Simplified webglUtils object for testing
  const webglUtils = {
    resizeCanvasToDisplaySize: function(canvas, multiplier) {
      multiplier = multiplier || 1;
      const width = canvas.clientWidth * multiplier | 0;
      const height = canvas.clientHeight * multiplier | 0;
      if (canvas.width !== width || canvas.height !== height) {
        canvas.width = width;
        canvas.height = height;
        return true;
      }
      return false;
    },
    
    createShader: function(gl, type, source) {
      const shader = gl.createShader(type);
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      const success = gl.getShaderParameter(shader, gl.COMPILE_STATUS);
      if (success) {
        return shader;
      }
      console.log(gl.getShaderInfoLog(shader));
      gl.deleteShader(shader);
      return null;
    },
    
    createProgram: function(gl, vertexShader, fragmentShader) {
      const program = gl.createProgram();
      gl.attachShader(program, vertexShader);
      gl.attachShader(program, fragmentShader);
      gl.linkProgram(program);
      const success = gl.getProgramParameter(program, gl.LINK_STATUS);
      if (success) {
        return program;
      }
      console.log(gl.getProgramInfoLog(program));
      gl.deleteProgram(program);
      return null;
    }
  };

  console.log('webgl-utils.js loaded successfully, webglUtils object created');
  return webglUtils;
}));
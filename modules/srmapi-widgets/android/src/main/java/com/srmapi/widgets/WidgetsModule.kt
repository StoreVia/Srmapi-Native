package com.srmapi.widgets

import expo.modules.kotlin.exception.Exceptions
import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition

class WidgetsModule : Module() {
  private val context get() = appContext.reactContext ?: throw Exceptions.ReactContextLost()

  override fun definition() = ModuleDefinition {
    Name("SrmapiWidgets")

    Function("save") { data: String ->
      WidgetStore.save(context, data)
      SrmapiWidget.updateAll(context)
    }

    Function("clear") {
      WidgetStore.clear(context)
      SrmapiWidget.updateAll(context)
    }
  }
}